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
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { reportTransactionTypes } from "../static-data";
import { useDaybookReportsOverview } from "@/features/transaction/queries-mutations";
import { TextHoverCard } from "@/components/hover-cards";
import { DaybookPdf } from "./day-book-pdf";
import {
  transactionRelatedKeys,
  useReportsDayBook,
} from "@/features/reports/queries-mutations";
import { getReportsDayBook } from "@/features/reports/services";
import { keepPreviousData } from "@tanstack/react-query";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";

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
  const currencyFormatter = useCurrencyPositionFormatter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(dayBookStatusTypes[0].value);
  const [type, setSelectedType] = useState(reportTransactionTypes[0].value);
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.today,
  });

  const debouncedSearch = useDebounce(search);
  const filterObj = {
    type: type === "all" ? null : type,
    search: debouncedSearch,
    page_size: 10,
    invoice_status: status === dayBookStatusTypes[0]?.value ? null : status,
    start_date: selectedDate?.from
      ? format(selectedDate.from, "yyyy-MM-dd")
      : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsDayBook({ ...filterObj }, { placeholderData: keepPreviousData });

  const { data: overview } = useDaybookReportsOverview({ ...filterObj }, {});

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
            type={type}
            title="Day Book Report"
            filterObj={filterObj}
            pdfProps={{
              type,
              moneyIn: overview?.money_in,
              moneyOut: overview?.money_out,
              totalAmount: overview?.total_amount,
              totalTransactions: overview?.count,
              currentDate: selectedDate?.from,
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
            <Select value={type} onValueChange={setSelectedType}>
              <SelectTrigger intent="outline">
                <SelectValue placeholder="All Transactions" />
              </SelectTrigger>
              <SelectContent>
                {reportTransactionTypes?.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {label}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger intent="outline">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                {dayBookStatusTypes?.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {label}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter
              disabled={true}
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </div>
          <ReportCardWrapper>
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
                    transactionData?.map(
                      ({
                        idx,
                        party_name,
                        type,
                        type_title,
                        number,
                        total_amount,
                        money_in,
                        money_out,
                      }) => (
                        <TableRow key={idx}>
                          <TableCell>
                            {type_title ? (
                              <TextHoverCard
                                text={`${type_title} ${
                                  number ? `#${number}` : ""
                                }`}
                              />
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}{" "}
                          </TableCell>
                          <TableCell>
                            <TextHoverCard
                              text={
                                party_name
                                  ? party_name
                                  : TRANSACTION_PARTY_NAME_MAP[type] ||
                                    TABLE_FALLBACK_TEXT
                              }
                            />
                          </TableCell>
                          <TableCell>
                            {total_amount
                              ? currencyFormatter(total_amount ?? 0)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                          <TableCell>
                            {money_in
                              ? currencyFormatter(money_in ?? 0)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                          <TableCell>
                            {money_out
                              ? currencyFormatter(money_out ?? 0)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                        </TableRow>
                      )
                    )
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

const dayBookStatusTypes = [
  { label: "All Status", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Partially Paid", value: "partial" },
];

export { DayBookReportSection };
