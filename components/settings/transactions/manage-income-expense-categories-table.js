import { TextHoverCard } from "@/components/hover-cards";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  AddEditCategoryForm,
  CategoryDialogContent,
} from "@/components/income-expense/add-edit-income-expense-category-form";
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
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useToast } from "@/hooks/use-toast";
import {
  useDeleteIncomeExpenseCategory,
  useIncomeExpenseCategories,
} from "@/query-mutations/income-expense";
import Image from "next/image";
import { useState } from "react";

function ManageIncomeExpenseCategoriesTable({ type, debouncedSearch }) {
  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useIncomeExpenseCategories({
      params: {
        search: debouncedSearch,
        type: type,
      },
    });
  const currencyFormatter = useCurrencyPositionFormatter();
  const categoriesCount = data?.pages?.[0]?.count ?? 0;
  const categoriesList = data?.pages.flatMap((page) => page.results) || [];

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: categoriesList?.length,
      totalDbRowCount: categoriesCount,
    });
  return (
    <>
      {isLoading || categoriesList?.length > 0 ? (
        <Table
          ref={tableContainerRef}
          containerClassName="max-h-[450px] overflow-y-auto"
          onTableContainerScroll={fetchMoreOnBottomReached}
        >
          <TableHeader>
            <TableRow>
              <TableHead>Category Name</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead className="text-right">Action</TableHead>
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
                      <TableCell>
                        <div className="flex justify-end">
                          <EditIncomeExpenseCategoryDialog
                            category={{
                              idx: idx,
                              name: name,
                              type: type,
                            }}
                          />
                          <DeleteCategoryModal
                            type={type}
                            isExpenseList={total_transactions > 0}
                            categoryIdx={idx}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                }
              )
            )}
            {isFetchingNextPage && <TableSkeleton row={10} col={3} />}
          </TableBody>
        </Table>
      ) : (
        <CategoryEmptySection />
      )}
    </>
  );
}
function DeleteCategoryModal({ type, isExpenseList, categoryIdx, isLoading }) {
  const [showDeleteCategoryDialog, setShowDeleteCategoryDialog] =
    useState(false);
  const typeTitle = type === "income" ? "Income" : "Expense";
  const { toast } = useToast();

  const { mutate, isPending } = useDeleteIncomeExpenseCategory({
    onSuccess: () => {
      toast({
        title: `${typeTitle} category deleted successfullly`,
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
function EditIncomeExpenseCategoryDialog({ category }) {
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
        <TooltipContent title="Edit Category" />
      </Tooltip>
      <CategoryDialogContent title="Edit Category">
        <AddEditCategoryForm
          onCategoryCreate={() => {
            setShowCategoryDialog(false);
          }}
          category={category}
          mode="edit"
        />
      </CategoryDialogContent>
    </Dialog>
  );
}
function CategoryEmptySection() {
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
          <EmptyTitle>No Category Found</EmptyTitle>
          <EmptyDescription>
            Please search different category name or create new category.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
export { ManageIncomeExpenseCategoriesTable };
