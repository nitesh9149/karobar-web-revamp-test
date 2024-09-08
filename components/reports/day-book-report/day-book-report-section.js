import { SearchInput } from "@/components/ui/input";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { format, isToday, isYesterday } from "date-fns";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDaybookReportsOverview } from "@/features/transaction/queries-mutations";
import { TextHoverCard } from "@/components/hover-cards";
import { DaybookPdf } from "./day-book-pdf";
import {
  transactionRelatedKeys,
  useReportsDayBook,
} from "@/features/reports/queries-mutations";
import { getReportsDayBook } from "@/features/reports/services";
import { keepPreviousData } from "@tanstack/react-query";
import {
  TRANSACTION_PARTY_NAME_MAP,
  TRANSACTIONS_URL_MAP,
} from "../all-transactions-report/all-transactions-report-section";
import { useRouter } from "next/router";
import { Dialog } from "@/components/ui/dialog";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import {
  PaymentDialogContent,
  PaymentForm,
} from "@/components/sales/payment/payment-form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "@/components/icons";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { Button } from "@/components/ui/button";

const DAY_BOOK_COLUMN_MAP = [
  {
    column: "Transaction Type",
    accessor: (value) =>
      `${value?.type_title} ${value?.number ? `#${value.number}` : ""}`,
  },
  {
    column: "Party Name",
    accessor: (value) =>
      value?.party_name
        ? value.party_name
        : TRANSACTION_PARTY_NAME_MAP[value?.type] || "",
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
  },
  {
    column: "Money In",
    accessor: (value) => value?.money_in,
  },
  {
    column: "Money Out",
    accessor: (value) => value?.money_out,
  },
];

const DayBookReportSection = () => {
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());

  const debouncedSearch = useDebounce(search);
  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    start_date: selectedDate ? format(selectedDate, "yyyy-MM-dd") : null,
    end_date: selectedDate ? format(selectedDate, "yyyy-MM-dd") : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsDayBook({ ...filterObj }, { placeholderData: keepPreviousData });

  const { data: overview } = useDaybookReportsOverview({ ...filterObj }, {});
  const { data: paymentMethods } = usePaymentAccounts();

  const transactionCount = data?.pages?.[0]?.count ?? 0;
  const transactionData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: transactionData?.length,
      totalDbRowCount: transactionCount,
    });

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <ReportSectionHeaders
            title="Day Book Report"
            filterObj={filterObj}
            pdfProps={{
              moneyIn: overview?.money_in,
              moneyOut: overview?.money_out,
              totalAmount: overview?.total_amount,
              totalTransactions: overview?.count,
              currentDate: selectedDate,
            }}
            disabled={isLoading || transactionCount < 1}
            columnMap={DAY_BOOK_COLUMN_MAP}
            fetchFn={getReportsDayBook}
            querykeyFn={transactionRelatedKeys.dayBookInfiniteList}
            pdfComponent={DaybookPdf}
          />
          <div className="flex items-start justify-start flex-wrap gap-3">
            <div className="w-full sm:max-w-80">
              <SearchInput
                value={search}
                onValueChange={(value) => setSearch(value)}
                size="slim"
                placeholder={`Search entries...`}
              />
            </div>
            <DayBookDatePicker date={selectedDate} setDate={setSelectedDate} />
          </div>
          <ReportCardWrapper count={transactionCount}>
            <ReportCard
              amount={overview?.count ?? 0}
              type="entries"
              description="Total Entries"
            />
            <ReportCard
              amount={overview?.total_amount ?? 0}
              description="Total Amount"
            />
            <ReportCard
              amount={overview?.money_in ?? 0}
              description="Money In"
            />
            <ReportCard
              amount={overview?.money_out ?? 0}
              description="Money Out"
            />
          </ReportCardWrapper>
          <div>
            {!isLoading && transactionCount < 1 ? (
              <NotFoundSection />
            ) : (
              <Table
                ref={tableContainerRef}
                containerClassName="max-h-[400px] overflow-y-auto"
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction Type</TableHead>
                    <TableHead>Party Name</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Money In</TableHead>
                    <TableHead>Money Out</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={5} />
                  ) : (
                    transactionData?.map((transaction) => (
                      <TransactionRow
                        key={transaction.idx}
                        transaction={transaction}
                        paymentMethods={paymentMethods}
                      />
                    ))
                  )}
                  {isFetchingNextPage && <TableSkeleton row={10} col={5} />}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const TransactionRow = ({ transaction, paymentMethods }) => {
  const router = useRouter();
  const currencyFormatter = useCurrencyPositionFormatter();
  const [isPaymentOpen, setPaymentOpen] = useState(false);
  const [isIcomeExpenseOpen, setIncomeExpenseOpen] = useState(false);
  const [deleteConfirmationDialogOpen, setDeleteConfirmationDialogOpen] =
    useState(false);
  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() =>
          transaction?.type === "payment-in" ||
          transaction?.type === "payment-out"
            ? setPaymentOpen(true)
            : transaction?.type === "income" || transaction?.type === "expense"
            ? setIncomeExpenseOpen(true)
            : router.push(
                `/${TRANSACTIONS_URL_MAP[transaction.type]}/${transaction.idx}`
              )
        }
      >
        <TableCell>
          {transaction?.type_title ? (
            <TextHoverCard
              text={`${transaction.type_title} ${
                transaction?.number ? `#${transaction.number}` : ""
              }`}
            />
          ) : (
            TABLE_FALLBACK_TEXT
          )}{" "}
        </TableCell>
        <TableCell>
          <TextHoverCard
            text={
              transaction?.party_name
                ? transaction.party_name
                : TRANSACTION_PARTY_NAME_MAP[transaction?.type] ||
                  TABLE_FALLBACK_TEXT
            }
          />
        </TableCell>
        <TableCell>
          {transaction?.total_amount
            ? currencyFormatter(transaction.total_amount ?? 0)
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {transaction?.money_in
            ? currencyFormatter(transaction.money_in ?? 0)
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {transaction?.money_out
            ? currencyFormatter(transaction.money_out ?? 0)
            : TABLE_FALLBACK_TEXT}
        </TableCell>
      </TableRow>
      <Dialog open={isPaymentOpen} onOpenChange={setPaymentOpen}>
        <PaymentDialogContent
          hidden={deleteConfirmationDialogOpen}
          type={transaction?.type}
          isEditMode
        >
          <PaymentForm
            initialDisableField
            deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
            setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
            paymentDetails={transaction}
            closeDialog={() => {
              setPaymentOpen(false);
            }}
          />
        </PaymentDialogContent>
      </Dialog>
      <Dialog open={isIcomeExpenseOpen} onOpenChange={setIncomeExpenseOpen}>
        <IncomeExpenseDialogContent
          hidden={deleteConfirmationDialogOpen}
          editMode={true}
          type={transaction.type}
        >
          <IncomeExpenseForm
            deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
            setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
            initialDisableField
            editMode={true}
            type={transaction?.type}
            expenseDetail={transaction}
            category={{
              idx: transaction?.category,
              name: transaction?.category_title,
              type: transaction?.type,
            }}
            paymentMethods={paymentMethods}
            onSaveExpense={() => {
              setIncomeExpenseOpen(false);
            }}
          />
        </IncomeExpenseDialogContent>
      </Dialog>
    </>
  );
};

const DayBookDatePicker = React.forwardRef(
  (
    {
      placeholder = "Pick a date",
      date,
      disabled,
      setDate,
      prevDateDisabled = false,
    },
    ref
  ) => {
    const dateFormatter = useDateFormatter();
    const [open, setOpen] = React.useState(false);
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            intent="outline"
            size="2"
            disabled={disabled}
            iconEnd={CalendarIcon}
            className="pl-3 text-default-secondary font-normal h-9 text-14 disabled:hover:text-default-secondary"
          >
            {date
              ? isToday(date)
                ? "Today"
                : isYesterday(date)
                ? "Yesterday"
                : dateFormatter(date)
              : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" sideOffset="1">
          <Calendar
            defaultMonth={date}
            initialFocus
            mode="single"
            selected={date}
            onSelect={(date) => {
              setOpen(false);
              const currentDateAndTime = new Date();
              const dateWithTimeAttached = new Date(
                date.getFullYear(),
                date.getMonth(),
                date.getDate(),
                currentDateAndTime.getHours(),
                currentDateAndTime.getMinutes(),
                currentDateAndTime.getSeconds(),
                currentDateAndTime.getMilliseconds()
              );
              setDate(dateWithTimeAttached);
            }}
            disabled={
              prevDateDisabled
                ? (date) => {
                    return isBefore(
                      date,
                      new Date(new Date().setHours(0, 0, 0, 0))
                    );
                  }
                : false
            }
          />
        </PopoverContent>
      </Popover>
    );
  }
);

DayBookDatePicker.displayName = "DayBookDatePicker";

export { DayBookReportSection };
