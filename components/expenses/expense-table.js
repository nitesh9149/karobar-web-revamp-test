"use client";
import React, { useState } from "react";
import { HeadingSm } from "../ui/typography";
import { TrashIcon, UnfoldIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioItem,
  DropdownMenuRadioGroup,
} from "../ui/dropdown-menu";
import { Button, ButtonWithLoader } from "../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { formatNumber } from "@/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { AddExpenseDialog } from "./add-expense-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import RemarkHoverCard from "../remark-hover-card";
import DateTooltip from "../date-tooltip";
import { Skeleton } from "../ui/skeleton";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useDebounce } from "@uidotdev/usehooks";
import { ExpandableSearch } from "../expandable-search";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "../ui/empty-state";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useTransactions } from "@/query-mutations/transactions";
import { useDeleteExpense } from "@/query-mutations/expense";

export function ExpenseTable({ expenseCategoryId = null }) {
  const [selectedSortBy, setSelectedSortBy] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearchValue = useDebounce(search, 200);
  const { data, isLoading, isError, error } = useTransactions({
    type: "expense",
    category: expenseCategoryId,
    ordering: selectedSortBy,
    search: debouncedSearchValue,
  });
  const expenseList = data?.pages.flatMap((page) => page.results);
  return (
    <>
      <div className="pt-7">
        <div className="space-y-6">
          <div className="flex gap-3 items-center">
            <HeadingSm>
              All Expenses{" "}
              {data?.pages[0]?.count ? `(${data?.pages[0]?.count})` : ""}
            </HeadingSm>
            <div className="flex-grow" />
            <ExpandableSearch value={search} onChange={setSearch} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button iconStart={UnfoldIcon} size="2" intent="outline">
                  Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup
                  value={selectedSortBy}
                  onValueChange={setSelectedSortBy}
                >
                  {sortByOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {expenseList?.length > 0 || isLoading ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exp No</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Payment Mode</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              {!isLoading ? (
                <TableBody>
                  {expenseList?.map((expense) => (
                    <TableRow key={expense.idx}>
                      <TableCell>{expense.number}</TableCell>
                      <TableCell>
                        <DateTooltip date={expense.date} />
                      </TableCell>
                      <TableCell>{expense.from_account_name}</TableCell>
                      <TableCell>
                        Rs. {formatNumber(Number(expense.total_amount))}
                      </TableCell>
                      <TableCell>
                        <RemarkHoverCard
                          remark={expense.note || TABLE_FALLBACK_TEXT}
                        />
                      </TableCell>
                      <TableCell>
                        <AddExpenseDialog mode="Edit" expenseDetail={expense} />
                        <DeleteExpenseItem expenseIdx={expense.idx} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              ) : (
                <TableBody>
                  <TableRow>
                    <TableCell className="py-2" colSpan="6">
                      <Skeleton className="h-[30px]" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="py-2" colSpan="6">
                      <Skeleton className="h-[30px]" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="py-2" colSpan="6">
                      <Skeleton className="h-[30px]" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="py-2" colSpan="6">
                      <Skeleton className="h-[30px]" />
                    </TableCell>
                  </TableRow>
                </TableBody>
              )}
            </Table>
          ) : (
            <div className="h-full grid place-content-center pt-6">
              <Empty>
                <figure className="w-[226px] aspect-square  mx-auto relative">
                  <Image
                    fill
                    className="object-cover"
                    src="/img/no-result-variant.png"
                    alt="Image for Empty List"
                  />
                </figure>
                <EmptyHeader>
                  <EmptyTitle>No Expense Found</EmptyTitle>
                  <EmptyDescription>
                    Add first Expense to this category from above
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const DeleteExpenseItem = ({ expenseIdx }) => {
  const [showDeleteExpenseDialog, setShowDeleteExpenseDialog] = useState(false);
  const { toast } = useToast();
  const { isPending, mutate } = useDeleteExpense({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: "Expense Deleted Successfullly!",
      });
      setShowDeleteExpenseDialog(false);
    },
  });
  function deleteExpense() {
    mutate(expenseIdx);
  }
  return (
    <AlertDialog
      open={showDeleteExpenseDialog}
      onOpenChange={setShowDeleteExpenseDialog}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              label="Delete Expense Item"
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
      <AlertDialogContentBasic
        className="lg:max-w-md"
        title="Delete Expense Item"
        description="Are you sure you want to delete the expense Item?"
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
            Yes Delete
          </ButtonWithLoader>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

const sortByOptions = [
  {
    label: "Latest",
    value: "-created_on",
  },
  {
    label: "Oldest",
    value: "created_on",
  },
  {
    label: "Amount: Low to High",
    value: "total_amount",
  },
  {
    label: "Amount: Hight to Low",
    value: "-total_amount",
  },
];
