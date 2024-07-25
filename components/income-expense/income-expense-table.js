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
} from "../ui/alert-dialog";
import { Button, ButtonWithLoader } from "../ui/button";
import { ImageGridWithPreviews } from "../image-preview";
import { RemarkHoverCard } from "../hover-cards";
import { AddEditIncomeExpenseDialog } from "./add-edit-income-expense-dialog";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useToast } from "@/hooks/use-toast";
import { useDeleteIncomeExpense } from "@/query-mutations/income-expense";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "../ui/empty-state";
import Image from "next/image";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

function IncomeExpenseTable({
  type = "expense",
  incomeExpenseList,
  incomeExpenseCount,
  isLoading,
  isFetching,
  fetchNextPage,
  isFetchingNextPage,
}) {
  const { data: paymentMethods } = usePaymentAccounts();

  const currencyFormatter = useCurrencyPositionFormatter();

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
          containerClassName="max-h-[calc(100vh-10.5rem)] overflow-y-auto"
          onTableContainerScroll={fetchMoreOnBottomReached}
        >
          <TableHeader>
            <TableRow>
              <TableHead>{typeTitle} No.</TableHead>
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
                <TableRow key={expense.idx}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {expense.number}
                      <ImageGridWithPreviews
                        images={[
                          expense.image_1,
                          expense.image_2,
                          expense.image_3,
                        ]}
                      />
                    </div>
                  </TableCell>
                  <TableCell>{expense.category_name}</TableCell>
                  <TableCell>
                    <DateTooltip date={expense.date} />
                  </TableCell>
                  <TableCell>{expense.from_account_name}</TableCell>
                  <TableCell>
                    {currencyFormatter(Number(expense.total_amount))}
                  </TableCell>
                  <TableCell>
                    <RemarkHoverCard
                      remark={expense.note || TABLE_FALLBACK_TEXT}
                    />
                  </TableCell>
                  <TableCell>
                    <AddEditIncomeExpenseDialog
                      type={type}
                      mode="Edit"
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
              ))
            ) : (
              <TableSkeleton col={6} row={20} />
            )}
            {isFetchingNextPage && <TableSkeleton row={5} col={6} />}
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
              label={`Delete ${typeTitle} Item`}
              intent="ghost"
              className="text-icon-error hover:text-icon-error"
              size="2"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Item" />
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
