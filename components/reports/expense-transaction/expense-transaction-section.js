import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { DateRangeFilter } from "@/components/date-range-filter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { NotFoundSection } from "../not-found-section";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RemarkHoverCard, TextHoverCard } from "@/components/hover-cards";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { format, formatDate } from "date-fns";
import { useAllIncomeExpenseCategories } from "@/features/income-expense/queries-mutations";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { keepPreviousData } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import { ExpenseTransactionPdf } from "./expense-transaction-pdf";
import { formatReportExcelDate } from "@/utils";
import {
  transactionRelatedKeys,
  useReportsIncomeExpenseList,
  useReportsIncomeExpenseOverview,
} from "@/features/reports/queries-mutations";
import { getReportsIncomeExpenseTransactions } from "@/features/reports/services";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import { Dialog } from "@/components/ui/dialog";
import { useRouter } from "next/router";
import { DateTooltip } from "@/components/date-tooltip";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

const EXPENSE_TRANSACTION_COLUMN_MAP = [
  {
    column: "Date",
    accessor: (value) => formatReportExcelDate(value?.date),
  },
  { column: "Category", accessor: (value) => value.category_title },
  { column: "Notes/Remarks", accessor: (value) => value.note },
  { column: "Amount", accessor: (value) => value.total_amount },
];

const ExpenseTransactionSection = ({ type = "income" }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });

  const debouncedSearch = useDebounce(search);

  const { data: categories } = useAllIncomeExpenseCategories({
    params: {
      type,
    },
  });

  const filterObj = {
    type,
    search: debouncedSearch,
    page_size: 10,
    start_date: selectedDate.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate.from
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
    category: category === "all" ? null : category,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsIncomeExpenseList(
      { ...filterObj },
      {
        placeholderData: keepPreviousData,
      }
    );

  const { data: overview } = useReportsIncomeExpenseOverview({
    ...filterObj,
  });

  const transactionCount = data?.pages?.[0]?.count ?? 0;
  const transactionData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: transactionData?.length,
      totalDbRowCount: transactionCount,
    });

  const { data: paymentMethods } = usePaymentAccounts();

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <ReportSectionHeaders
            title={`${type === "income" ? "Income" : "Expense"} Transaction`}
            filterObj={filterObj}
            disabled={isLoading || transactionCount < 1}
            pdfProps={{
              totalAmount: overview?.total ?? 0,
              totalEntries: transactionCount,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              category:
                categories?.find((cat) => cat.idx === category)?.name ||
                "All Category",
            }}
            columnMap={EXPENSE_TRANSACTION_COLUMN_MAP}
            fetchFn={getReportsIncomeExpenseTransactions}
            querykeyFn={transactionRelatedKeys.incomeExpenseInfiniteList}
            pdfComponent={ExpenseTransactionPdf}
          />
          <div className="flex items-start justify-start flex-wrap gap-3">
            <div className="w-full sm:max-w-80">
              <SearchInput
                value={search}
                onValueChange={(value) => setSearch(value)}
                size="slim"
                placeholder={`Search...`}
              />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger intent="outline" className="max-w-[150px]">
                <SelectValue placeholder="All Category" />
              </SelectTrigger>
              <SelectContent className="max-w-[200px]">
                <SelectItemWithItemText value="all">
                  All Category
                </SelectItemWithItemText>
                {categories?.map(({ name, idx }) => (
                  <SelectItemWithItemText key={idx} value={idx}>
                    {name}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </div>
          <ReportCardWrapper>
            <ReportCard
              amount={overview?.total ?? 0}
              description="Total Amount"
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
                    <TableHead>Date</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Notes/Remarks</TableHead>
                    <TableHead>Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={4} />
                  ) : (
                    transactionData?.map((transaction) => (
                      <TransactionRow
                        key={transaction.idx}
                        transaction={transaction}
                        paymentMethods={paymentMethods}
                      />
                    ))
                  )}
                  {isFetchingNextPage && <TableSkeleton row={10} col={4} />}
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
  const [isIcomeExpenseOpen, setIncomeExpenseOpen] = useState(false);
  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() => setIncomeExpenseOpen(true)}
      >
        <TableCell>
          {transaction?.date ? (
            <DateTooltip date={transaction.date} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>
          {transaction?.category_title ? (
            <TextHoverCard text={transaction.category_title} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>
          {transaction?.note ? (
            <RemarkHoverCard remark={transaction.note} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>
          {currencyFormatter(transaction?.total_amount ?? 0)}
        </TableCell>
      </TableRow>
      <Dialog open={isIcomeExpenseOpen} onOpenChange={setIncomeExpenseOpen}>
        <IncomeExpenseDialogContent editMode={true} type={transaction.type}>
          <IncomeExpenseForm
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

export { ExpenseTransactionSection };
