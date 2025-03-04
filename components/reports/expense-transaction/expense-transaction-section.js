import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useEffect, useState } from "react";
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
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { NotFoundSection } from "../not-found-section";
import { RemarkHoverCard, TextHoverCard } from "@/components/hover-cards";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { format } from "date-fns";
import { useAllIncomeExpenseCategories } from "@/features/income-expense/queries-mutations";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import { ExpenseTransactionPdf } from "./expense-transaction-pdf";
import {
  transactionRelatedKeys,
  useReportsIncomeExpenseList,
  useReportsIncomeExpenseOverview,
} from "@/features/reports/queries-mutations";
import { DateTooltip } from "@/components/date-tooltip";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { getReportsIncomeExpenseTransactions } from "@/features/reports/services";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const EXPENSE_TRANSACTION_COLUMN_MAP = (type) => [
  {
    column: type === "income" ? "incNo" : "expNo",
    accessor: (value) =>
      value?.manual_number ? value?.manual_number : value?.number,
  },
  { column: "category", accessor: (value) => value?.category_title },
  {
    type: "date",
    column: "date",
    accessor: (value) => value?.date,
  },
  { column: "paymentMode", accessor: (value) => value?.from_account_name },
  {
    type: "amount",
    showTotal: true,
    accessor: (value) => value?.total_amount,
    column: "totalAmount",
  },
  {
    type: "remarks",
    column: "notesSlashRemarks",
    accessor: (value) => value?.note,
  },
];

const ExpenseTransactionSection = ({ type = "income" }) => {
  const {} = useTranslation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const debouncedSearch = useDebounce(search);
  const { data: paymentMethods } = usePaymentAccounts();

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
      ? format(selectedDate.from, "yyyy-MM-dd")
      : null,
    end_date: selectedDate.from ? format(selectedDate.to, "yyyy-MM-dd") : null,
    category: category === "all" ? null : category,
    ordering: "-date",
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsIncomeExpenseList({ ...filterObj });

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

  useEffect(() => {
    if (debouncedSearch) {
      mixpanel.trackViewReportFilters({ search: debouncedSearch, type });
    }
  }, [type, debouncedSearch]);

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <ReportSectionHeaders
            count={transactionCount}
            title={t(
              type === "income"
                ? "incomeTransactionReport"
                : "expenseTransactoinReport",
            )}
            filterObj={filterObj}
            disabled={isLoading || transactionCount < 1}
            pdfProps={{
              totalAmount: overview?.total ?? 0,
              totalEntries: transactionCount,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              category:
                categories?.find((cat) => cat.idx === category)?.name ||
                t("allCategory"),
            }}
            columnMap={EXPENSE_TRANSACTION_COLUMN_MAP(type)}
            fetchFn={getReportsIncomeExpenseTransactions}
            querykeyFn={transactionRelatedKeys.incomeExpenseInfiniteList}
            pdfComponent={ExpenseTransactionPdf}
          />
          <div className="flex items-start justify-start flex-wrap gap-3">
            <div className="w-full sm:max-w-80">
              <SearchInput
                size="slim"
                value={search}
                placeholder={`${t("search")}...`}
                onValueChange={(value) => setSearch(value)}
              />
            </div>
            <Select
              value={category}
              onValueChange={(value) => {
                setCategory(value);
                mixpanel.trackViewReportFilters({
                  type,
                  incomeExpenseCategory: category,
                });
              }}
            >
              <SelectTrigger intent="outline" className="max-w-[150px]">
                <SelectValue placeholder={t("allCategory")} />
              </SelectTrigger>
              <SelectContent className="max-w-[200px]">
                <SelectItemWithItemText value="all">
                  {t("allCategory")}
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
              onSelect={(range) => {
                setSelectedDate(range);
                mixpanel.trackViewReportFilters({ type, dateRange: range });
              }}
            />
          </div>
          <ReportCardWrapper count={transactionCount}>
            <ReportCard
              amount={overview?.total ?? 0}
              description={t("totalAmount")}
            />
          </ReportCardWrapper>
          <div>
            {!isLoading && transactionCount < 1 ? (
              <NotFoundSection />
            ) : (
              <Table
                ref={tableContainerRef}
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      {t(type === "income" ? "incNo" : "expNo")}
                    </TableHead>
                    <TableHead>{t("category")}</TableHead>
                    <TableHead>{t("date")}</TableHead>
                    <TableHead>{t("paymentMode")}</TableHead>
                    <TableHead>{t("totalAmount")}</TableHead>
                    <TableHead>{t("notesSlashRemarks")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={6} />
                  ) : (
                    transactionData?.map((transaction) => (
                      <TransactionRow
                        key={transaction.idx}
                        transaction={transaction}
                        paymentMethods={paymentMethods}
                      />
                    ))
                  )}
                  {isFetchingNextPage && <TableSkeleton row={10} col={6} />}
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
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <TransactionRowWrapper
      transaction={transaction}
      paymentMethods={paymentMethods}
    >
      <TableCell>
        {transaction?.number ? (
          <TextHoverCard
            text={
              transaction.manual_number
                ? transaction.manual_number
                : transaction.number
            }
          />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell className="max-w-48">
        {transaction?.category_title
          ? transaction.category_title
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell>
        {transaction?.from_account_name ? (
          <TextHoverCard text={transaction.from_account_name} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell>{currencyFormatter(transaction?.total_amount ?? 0)}</TableCell>
      <TableCell>
        {transaction?.note ? (
          <RemarkHoverCard remark={transaction.note} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
    </TransactionRowWrapper>
  );
};

export { ExpenseTransactionSection };
