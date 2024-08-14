import React, { useState } from "react";
import { TrashIcon } from "@/components/icons";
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
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { RemarkHoverCard, TextHoverCard } from "@/components/hover-cards";
import { AddEditIncomeExpenseDialog } from "./add-edit-income-expense-dialog";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useToast } from "@/hooks/use-toast";
import { useDeleteIncomeExpense } from "@/features/income-expense/queries-mutations";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { Dialog } from "@/components/ui/dialog";
import { useToggle } from "@/hooks/use-toggle";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "./add-edit-income-expense-form";

function IncomeExpenseTable({
  type = "expense",
  incomeExpenseList,
  incomeExpenseCount,
  paymentMethods,
  isLoading,
  isFetching,
  fetchNextPage,
  isFetchingNextPage,
}) {
  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: incomeExpenseList?.length,
      totalDbRowCount: incomeExpenseCount,
    });

  const typeTitle = type === "income" ? "Income" : "Expense";
  return (
    <>
      {incomeExpenseList?.length || isLoading ? (
        <Table
          ref={tableContainerRef}
          containerClassName="max-h-[calc(100vh-15rem)] overflow-y-auto"
          onTableContainerScroll={fetchMoreOnBottomReached}
        >
          <TableHeader>
            <TableRow>
              <TableHead>{type === "expense" ? "Exp" : "Inc"} No.</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Payment Mode</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Remarks</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {!isLoading ? (
              incomeExpenseList?.map((expense) => (
                <IncomeExpenseTableRow
                  key={expense.idx}
                  paymentMethods={paymentMethods}
                  expense={expense}
                  type={type}
                  typeTitle={typeTitle}
                />
              ))
            ) : (
              <TableSkeleton col={7} row={20} />
            )}
            {isFetchingNextPage && <TableSkeleton row={5} col={7} />}
          </TableBody>
        </Table>
      ) : (
        <div className="py-8">
          <NoIncomeExpenseEmptyView typeTitle={typeTitle} type={type} />
        </div>
      )}
    </>
  );
}

function DeleteOperation({ typeTitle, type, expenseIdx }) {
  const [deleteIncomeExpenseDialogOpen, setDeleteIncomeExpenseDialogOpen] =
    useState(false);
  return (
    <AlertDialog
      open={deleteIncomeExpenseDialogOpen}
      onOpenChange={setDeleteIncomeExpenseDialogOpen}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              onClick={(e) => e.stopPropagation()}
              label={`Delete ${typeTitle} Item`}
              intent="ghost"
              className="text-icon-error hover:text-icon-error"
              size="2"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title={`Delete ${typeTitle}`} />
      </Tooltip>
      <DeleteIncomeExpenseItem type={type} expenseIdx={expenseIdx} />
    </AlertDialog>
  );
}

const DeleteIncomeExpenseItem = ({ type, expenseIdx, afterSuccess }) => {
  const { toast } = useToast();
  const typeTitle = type === "income" ? "Income" : "Expense";

  const { isPending, mutate } = useDeleteIncomeExpense({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: `${typeTitle} deleted successfully!`,
      });
      afterSuccess();
    },
  });

  function deleteExpense() {
    mutate(expenseIdx);
  }

  return (
    <AlertDialogContentBasic
      className="lg:max-w-md"
      title={`Delete ${typeTitle} Item`}
      description={`Are you sure you want to delete the ${type} Item?`}
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button intent="outline" size="2">
            Cancel
          </Button>
        </AlertDialogCancel>
        <ButtonWithLoader
          disabledAndLoading={isPending}
          onClick={deleteExpense}
          intent="danger"
          size="2"
        >
          Yes, Delete
        </ButtonWithLoader>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
};

const IncomeExpenseTableRow = ({
  expense,
  paymentMethods,
  type,
  typeTitle,
  mode,
}) => {
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [showPrefixDialog, togglePrefixDialog] = useToggle(false);
  const openCategoryDialog = () => {
    setShowExpenseDialog(false);
  };
  const currencyFormatter = useCurrencyPositionFormatter();
  const imagesForPreview = [null, null, null];
  expense.images.forEach((image, index) => {
    imagesForPreview[index] = image.image;
  });
  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() => setShowExpenseDialog(true)}
      >
        <TableCell className="min-w-[80px]">
          <div className="flex flex-col gap-1">
            {expense.number}
            <ImageGridWithPreviews images={imagesForPreview} />
          </div>
        </TableCell>
        <TableCell>
          {expense.category_name ? (
            <TextHoverCard text={expense.category_name} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>
          <DateTooltip date={expense.date} />
        </TableCell>

        <TableCell>
          {" "}
          {expense?.from_account_name ? (
            <TextHoverCard text={expense.from_account_name} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>{currencyFormatter(Number(expense.total_amount))}</TableCell>
        <TableCell className="min-w-[180px]">
          <RemarkHoverCard remark={expense.note || TABLE_FALLBACK_TEXT} />
        </TableCell>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <AddEditIncomeExpenseDialog
            type={type}
            editMode={true}
            expenseDetail={expense}
            category={{
              idx: expense?.category,
              name: expense?.category_name,
              type: type,
            }}
            paymentMethods={paymentMethods}
          />
          <DeleteOperation
            expenseIdx={expense.idx}
            type={type}
            typeTitle={typeTitle}
          />
        </TableCell>
      </TableRow>
      <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
        <IncomeExpenseDialogContent
          hidden={showPrefixDialog}
          title={mode == "Add" ? `Add ${typeTitle}` : `Edit ${typeTitle}`}
        >
          <IncomeExpenseForm
            editMode={true}
            type={type}
            expenseDetail={expense}
            category={{
              idx: expense?.category,
              name: expense?.category_name,
              type: type,
            }}
            openCategoryDialog={openCategoryDialog}
            showPrefixDialog={showPrefixDialog}
            togglePrefixDialog={togglePrefixDialog}
            paymentMethods={paymentMethods}
            onSaveExpense={() => {
              setShowExpenseDialog(false);
            }}
          />
        </IncomeExpenseDialogContent>
      </Dialog>
    </>
  );
};

function NoIncomeExpenseEmptyView({ typeTitle, type }) {
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>No {typeTitle} Found</EmptyTitle>
        <EmptyDescription>
          Please search with different keywords or create new {type}.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
export { IncomeExpenseTable };
