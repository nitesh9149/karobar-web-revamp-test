import React, { useState } from "react";
import { HeadingSm } from "@/components/ui/typography";
import { EditIcon, TrashIcon, UnfoldIcon } from "@/components/icons";
import { IconButton, IconButtonLink } from "@/components/ui/icon-button";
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
import {
  useDeleteIncomeExpense,
  useDeletePartyWiseExpense,
} from "@/features/income-expense/queries-mutations";
import { useRouter } from "next/router";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { DialogTrigger } from "@/components/ui/dialog";
import { useTranslation } from "next-i18next";
import { INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING } from "./add-edit-income-expense-form";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

function IncomeExpenseTransactions({ type = "expense" }) {
  const router = useRouter();
  const { t } = useTranslation();
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();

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

  const typeTitle = t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]);

  const isInitialFetch =
    !isLoading && !incomeExpenseList.length && !debouncedSearchValue;
  return (
    <>
      {!isInitialFetch ? (
        <div className="border-t pt-7 border-border ">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <HeadingSm>
                {t(`all${typeTitle}`)}{" "}
                {incomeExpenseCount ? `(${incomeExpenseCount})` : ""}
              </HeadingSm>
              <div className="flex-grow" />
              <ExpandableSearch value={search} onChange={setSearch} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button iconStart={UnfoldIcon} size="2" intent="outline">
                    {t("sort")}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuRadioGroup
                    value={selectedSortBy}
                    onValueChange={setSelectedSortBy}
                  >
                    {sortByOptions.map(({ label, value }) => (
                      <DropdownMenuRadioItem key={value} value={value}>
                        {t(label)}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            {incomeExpenseList?.length > 0 || isLoading ? (
              <Table
                ref={tableContainerRef}
                onTableContainerScroll={fetchMoreOnBottomReached}
                containerClassName="max-h-[calc(100vh-10.5rem)] overflow-y-auto"
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>{`${t(`${type}No`)}.`}</TableHead>
                    <TableHead>{t("date")}</TableHead>
                    <TableHead>{t("paymentMode")}</TableHead>
                    <TableHead>{t("totalAmount")}</TableHead>
                    <TableHead>{t("remarks")}</TableHead>
                    <TableHead>{t("action")}</TableHead>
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
                          {type === "expense" && isPartyWiseExpenseEnabled ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <IconButtonLink
                                  intent="ghost"
                                  size="2"
                                  label="Edit Expense Item"
                                  href={`/expense/${expense.idx}`}
                                >
                                  <EditIcon />
                                </IconButtonLink>
                              </TooltipTrigger>
                              <TooltipContent
                                title={t("editFill", { text: typeTitle })}
                              />
                            </Tooltip>
                          ) : (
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
                                  title={t("editFill", { text: typeTitle })}
                                />
                              </Tooltip>
                            </AddEditIncomeExpenseDialog>
                          )}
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
                    <EmptyTitle>{t("noResultsFound")}</EmptyTitle>
                    <EmptyDescription>
                      {t("trySearchingForOtherKeywords")}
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
              <EmptyTitle>{t(`no${typeTitle}Found`)}</EmptyTitle>
              <EmptyDescription>
                {t(`clickToAddNew${typeTitle}`)}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      )}
    </>
  );
}

function DeleteOperation({ typeTitle, type, expenseIdx }) {
  const { t } = useTranslation();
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
              size="2"
              intent="ghost"
              label={`Delete ${typeTitle} Item`}
              className="text-icon-error hover:text-icon-error"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent
          title={t("deleteItemFill", {
            text: t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]),
          })}
        />
      </Tooltip>
      <DeleteIncomeExpenseItem type={type} expenseIdx={expenseIdx} />
    </AlertDialog>
  );
}

const DeleteIncomeExpenseItem = ({ type, expenseIdx, afterSuccess }) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const typeTitle = t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]);

  function onDeleteSuccess() {
    toast({
      intent: "successOutline",
      title: t("deletedSuccessfully", { text: typeTitle }),
    });
    afterSuccess?.();
  }

  const deleteIncomeMutation = useDeleteIncomeExpense({
    onSuccess: onDeleteSuccess,
  });
  const deletePartyWiseExpenseMutation = useDeletePartyWiseExpense({
    onSuccess: onDeleteSuccess,
  });

  const { isPending, mutate } =
    type === "expense" ? deletePartyWiseExpenseMutation : deleteIncomeMutation;

  function deleteExpense() {
    mutate(expenseIdx);
  }

  return (
    <AlertDialogContentBasic
      className="lg:max-w-md"
      title={t("deleteItemFill", { text: typeTitle })}
      description={t("deleteItemConfirmFill", { text: typeTitle })}
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button intent="outline" size="2">
            {t("cancel")}
          </Button>
        </AlertDialogCancel>
        <ButtonWithLoader
          size="2"
          intent="danger"
          onClick={deleteExpense}
          disabledAndLoading={isPending}
        >
          {t("yesDelete")}
        </ButtonWithLoader>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
};

const sortByOptions = [
  {
    label: "latest",
    value: "-created_on",
  },
  {
    label: "oldest",
    value: "created_on",
  },
  {
    label: "amountLowToHigh",
    value: "total_amount",
  },
  {
    label: "amountHighToLow",
    value: "-total_amount",
  },
];

export { DeleteIncomeExpenseItem, IncomeExpenseTransactions };
