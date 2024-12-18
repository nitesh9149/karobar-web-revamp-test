import { SearchInput } from "@/components/ui/input";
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
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { format } from "date-fns";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { keepPreviousData } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ExpenseCategoryPdf } from "./expense-category-pdf";
import { TextHoverCard } from "@/components/hover-cards";
import {
  transactionRelatedKeys,
  useReportsIncomeExpenseCategories,
  useReportsIncomeExpenseCategoriesOverview,
} from "@/features/reports/queries-mutations";
import { getReportsIncomeExpenseCategories } from "@/features/reports/services";
import mixpanel from "@/lib/mixpanel";

const EXPENSE_CATEGORY_COLUMN_MAP = [
  { column: "Category", accessor: (value) => value?.name },
  {
    column: "Total Transactions",
    accessor: (value) => value?.total_transactions,
    type: "amount",
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
    type: "amount",
  },
];

const IncomeExpenseCategorySection = ({ type = "income" }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const debouncedSearch = useDebounce(search);
  const filterObj = {
    type,
    search: debouncedSearch,
    page_size: 10,
    start_date: selectedDate?.from
      ? format(selectedDate.from, "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to ? format(selectedDate.to, "yyyy-MM-dd") : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsIncomeExpenseCategories(
      { ...filterObj },
      {
        placeholderData: keepPreviousData,
      }
    );

  const { data: overview } = useReportsIncomeExpenseCategoriesOverview({
    ...filterObj,
  });
  const categoriesCount = data?.pages?.[0]?.count ?? 0;
  const categoriesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: categoriesData?.length,
      totalDbRowCount: categoriesCount,
    });

  useEffect(() => {
    if (debouncedSearch) {
      mixpanel.trackViewReportFilters({ type, search: debouncedSearch });
    }
  }, [debouncedSearch, type]);

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <ReportSectionHeaders
            type={type}
            title={`${
              type === "income" ? "Income" : "Expense"
            } Category Report`}
            filterObj={filterObj}
            pdfProps={{
              totalAmount: overview?.total,
              totalEntries: categoriesCount,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
            }}
            disabled={isLoading || categoriesCount < 1}
            columnMap={EXPENSE_CATEGORY_COLUMN_MAP}
            fetchFn={getReportsIncomeExpenseCategories}
            querykeyFn={
              transactionRelatedKeys.incomeExpenseCategoryInfiniteList
            }
            pdfComponent={ExpenseCategoryPdf}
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
            <DateRangeFilter
              selected={selectedDate}
              onSelect={(range) => {
                setSelectedDate(range);
                mixpanel.trackViewReportFilters({ type, dateRange: range });
              }}
            />
          </div>
          <ReportCardWrapper count={categoriesCount}>
            <ReportCard
              amount={overview?.total ?? 0}
              description="Total Amount"
            />
          </ReportCardWrapper>
          <div>
            {!isLoading && categoriesCount < 1 ? (
              <NotFoundSection />
            ) : (
              <Table
                ref={tableContainerRef}
                containerClassName="max-h-[400px] overflow-y-auto"
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Total Transactions</TableHead>
                    <TableHead>Total Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={3} />
                  ) : (
                    categoriesData?.map(
                      ({ idx, name, total_transactions, total_amount }) => (
                        <TableRow key={idx}>
                          <TableCell>
                            {name ? (
                              <TextHoverCard text={name} />
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}
                          </TableCell>
                          <TableCell>{total_transactions ?? 0}</TableCell>
                          <TableCell>
                            {currencyFormatter(total_amount ?? 0)}
                          </TableCell>
                        </TableRow>
                      )
                    )
                  )}
                  {isFetchingNextPage && <TableSkeleton row={10} col={3} />}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export { IncomeExpenseCategorySection };
