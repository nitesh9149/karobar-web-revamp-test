import React, { useState } from "react";
import { EditIcon, TrashIcon } from "@/components/icons";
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
  INCOME_EXPENSE_TYPE_TITLE_MAPPING,
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "./add-edit-income-expense-form";
import { DialogTrigger } from "@radix-ui/react-dialog";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { isCurrentBusinessArchived } from "@/utils";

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

  const typeTitle = INCOME_EXPENSE_TYPE_TITLE_MAPPING[type];
  return (
    <>
      {incomeExpenseList?.length || isLoading ? (
        <Table
          ref={tableContainerRef}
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
              {!isCurrentBusinessArchived() && <TableHead>Action</TableHead>}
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

function DeleteOperation({ type, expenseIdx }) {
  const [deleteIncomeExpenseDialogOpen, setDeleteIncomeExpenseDialogOpen] =
    useState(false);

  const typeTitle = INCOME_EXPENSE_TYPE_TITLE_MAPPING[type];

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
  const imagesForPreview = expense.images.map((image) => image.image);

  const isPermissionViewIncomeExpense = useStaffPermissionCheck(
    "view_income_expense",
  );

  const isPermissionEditIncomeExpense = useStaffPermissionCheck(
    "edit_income_expense",
  );

  const isPermissionDeleteIncomeExpense = useStaffPermissionCheck(
    "delete_income_expense",
  );
  const title = mode == "Add" ? `Add ${typeTitle}` : `Edit ${typeTitle}`;
  const dialogTitle = isCurrentBusinessArchived()
    ? `Detail of ${typeTitle} #${expense.manual_number || expense.number}`
    : title;

  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() => {
          if (isPermissionViewIncomeExpense) {
            setShowExpenseDialog(true);
          }
          mixpanel.trackViewTransactionDetail(type);
        }}
      >
        <TableCell className="min-w-[80px]">
          <div className="flex flex-col gap-1">
            {expense.manual_number ? expense.manual_number : expense.number}
            <ImageGridWithPreviews images={imagesForPreview} />
          </div>
        </TableCell>
        <TableCell className="max-w-48">
          {expense.category_name ? expense.category_name : TABLE_FALLBACK_TEXT}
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
        {!isCurrentBusinessArchived() && (
          <TableCell onClick={(e) => e.stopPropagation()}>
            {isPermissionEditIncomeExpense && (
              <AddEditIncomeExpenseDialog
                type={type}
                editMode
                expenseDetail={expense}
                category={{
                  idx: expense?.category,
                  name: expense?.category_name,
                  type: type,
                }}
                paymentMethods={paymentMethods}
              >
                <Tooltip>
                  <DialogTrigger asChild>
                    <TooltipTrigger asChild>
                      <IconButton
                        intent="ghost"
                        size="2"
                        label="Edit Expense Item"
                      >
                        <EditIcon />
                      </IconButton>
                    </TooltipTrigger>
                  </DialogTrigger>

                  <TooltipContent
                    title={`Edit ${INCOME_EXPENSE_TYPE_TITLE_MAPPING[type]}`}
                  />
                </Tooltip>
              </AddEditIncomeExpenseDialog>
            )}

            {isPermissionDeleteIncomeExpense && (
              <DeleteOperation type={type} expenseIdx={expense.idx} />
            )}
          </TableCell>
        )}
      </TableRow>

      <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
        <IncomeExpenseDialogContent
          hidden={showPrefixDialog}
          type={type}
          title={dialogTitle}
        >
          <IncomeExpenseForm
            editMode
            type={type}
            expenseDetail={expense}
            initialDisableField={
              !isPermissionEditIncomeExpense || isCurrentBusinessArchived()
            }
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
