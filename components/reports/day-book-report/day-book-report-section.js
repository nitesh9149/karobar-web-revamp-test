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
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { format, formatDate } from "date-fns";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { reportTransactionTypes } from "../static-data";
import {
  transactionKeys,
  useAllTransactionReportsOverview,
  useDaybookReportsOverview,
  useInfiniteTransactions,
} from "@/features/transaction/queries-mutations";
import { getTransactions } from "@/features/transaction/services";
import { TextHoverCard } from "@/components/hover-cards";
import { TODAY } from "@/components/calendar-range-popover";
import { DaybookPdf } from "./day-book-pdf";

const DAY_BOOK_COLUMN_MAP = [
  {
    column: "Transaction Type",
    accessor: (value) => value?.type_name,
  },
  {
    column: "Party Name",
    accessor: (value) => value?.party_details?.name,
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
  },
  {
    column: "Money In",
    accessor: (value) => value?.balance_amount,
  },
  {
    column: "Money Out",
    accessor: (value) => value?.used_amount,
  },
];

const DayBookReportSection = () => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [search, setSearch] = useState("");
  const [type, setSelectedType] = useState(reportTransactionTypes[0].value);

  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });

  const debouncedSearch = useDebounce(search);
  const filterObj = {
    type: type === "all" ? null : type,
    search: debouncedSearch,
    page_size: 10,
    start_date: format(new Date(), "yyyy-MM-dd"),
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteTransactions({ ...filterObj });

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
            }}
            disabled={isLoading || transactionCount < 1}
            columnMap={DAY_BOOK_COLUMN_MAP}
            fetchFn={getTransactions}
            querykeyFn={transactionKeys.infiniteList}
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
            <DateRangeFilter
              initialDate={TODAY}
              disabled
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
                        party_details,
                        type_name,
                        total_amount,
                        balance_amount,
                        used_amount,
                      }) => (
                        <TableRow key={idx}>
                          <TableCell>
                            {type_name || TABLE_FALLBACK_TEXT}
                          </TableCell>
                          <TableCell>
                            {party_details?.name ? (
                              <TextHoverCard text={party_details.name} />
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}
                          </TableCell>
                          <TableCell>
                            {currencyFormatter(total_amount ?? 0)}
                          </TableCell>
                          <TableCell>
                            {currencyFormatter(balance_amount ?? 0)}
                          </TableCell>
                          <TableCell>
                            {currencyFormatter(used_amount ?? 0)}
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

export { DayBookReportSection };
