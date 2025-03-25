import React, { useState } from "react";
import { HeadingSm } from "@/components/ui/typography";
import { EditIcon, TrashIcon, UnfoldIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioItem,
  DropdownMenuRadioGroup,
} from "@/components/ui/dropdown-menu";
import { Button, ButtonWithLoader } from "@/components/ui/button";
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
import { AddEditIncomeExpenseDialog } from "./add-edit-income-expense-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { RemarkHoverCard } from "@/components/hover-cards";
import { DateTooltip } from "@/components/date-tooltip";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ExpandableSearch } from "@/components/expandable-search";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useDeleteIncomeExpense } from "@/features/income-expense/queries-mutations";
import { useRouter } from "next/router";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { DialogTrigger } from "@/components/ui/dialog";

function IncomeExpenseTransactions({ type = "expense" }) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [selectedSortBy, setSelectedSortBy] = useState("");
  const currencyFormatter = useCurrencyPositionFormatter();
  const debouncedSearchValue = useDebounce(search);
  const expenseCategoryId = router.query.id;
  const { data: paymentMethods } = usePaymentAccounts();

  const { data, isLoading, isFetchingNextPage, fetchNextPage, isFetching } =
    useInfiniteTransactions({
      type: type,
      category: expenseCategoryId,
      ordering: selectedSortBy,
      search: debouncedSearchValue,
      page_size: 20,
    });

  const incomeExpenseList = data?.pages.flatMap((page) => page.results);
  const incomeExpenseCount = data?.pages?.[0]?.count ?? 0;

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: incomeExpenseList?.length,
      totalDbRowCount: incomeExpenseCount,
    });

  const typeTitle = type === "income" ? "Income" : "Expense";

  const isInitialFetch =
    !isLoading && !incomeExpenseList.length && !debouncedSearchValue;

  return (
    <>
      {!isInitialFetch ? (
        <div className="pt-7 border-t border-border ">
          <div className="space-y-6">
            <div className="flex gap-3 items-center">
              <HeadingSm>
                All {typeTitle}{" "}
                {incomeExpenseCount ? `(${incomeExpenseCount})` : ""}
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
            {incomeExpenseList?.length > 0 || isLoading ? (
              <Table
                ref={tableContainerRef}
                containerClassName="max-h-[calc(100vh-10.5rem)] overflow-y-auto"
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>{typeTitle} No.</TableHead>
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
                                  <IconButton intent="ghost" size="2">
                                    <EditIcon />
                                  </IconButton>
                                </TooltipTrigger>
                              </DialogTrigger>

                              <TooltipContent
                                title={`Edit ${INCOME_EXPENSE_TYPE_TITLE_MAPPING[type]}`}
                              />
                            </Tooltip>
                          </AddEditIncomeExpenseDialog>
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
              <div className="h-full grid place-content-center pt-[10vh]">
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
                    <EmptyTitle>No {typeTitle} Found</EmptyTitle>
                    <EmptyDescription>
                      Try searching for other keywords
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="h-full grid place-content-center pt-[12vh]">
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
              <EmptyTitle>No {typeTitle} Found</EmptyTitle>
              <EmptyDescription>
                To add {type} to this category, click on the &apos;Add New{" "}
                {typeTitle}&apos; button.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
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
      afterSuccess?.();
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

export { DeleteIncomeExpenseItem, IncomeExpenseTransactions };
