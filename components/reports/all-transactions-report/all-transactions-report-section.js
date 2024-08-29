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
  useInfiniteTransactions,
} from "@/features/transaction/queries-mutations";
import { getTransactions } from "@/features/transaction/services";
import { AllTransactionsPdf } from "./all-transactions-pdf";
import { TextHoverCard } from "@/components/hover-cards";
import { formatReportExcelDate } from "@/utils";

const ALL_TRANSACTIONS_COLUMN_MAP = [
  {
    column: "Date",
    accessor: (value) => formatReportExcelDate(value?.date),
  },
  {
    column: "Transaction Type",
    accessor: (value) =>
      `${value?.type_name} ${value?.number ? `#${value.number}` : ""}`,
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
    column: "Received Amount",
    accessor: (value) => value?.used_amount,
  },
  {
    column: "Balance Amount",
    accessor: (value) => value?.balance_amount,
  },
];

const AllTransactionsReportSection = () => {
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
    start_date: selectedDate.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate.from
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteTransactions({ ...filterObj });

  const { data: overview } = useAllTransactionReportsOverview(
    { ...filterObj },
    {}
  );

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
            title="All Transactions Report"
            filterObj={filterObj}
            pdfProps={{
              type,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              toGive: overview?.paid_amount,
              paid: overview?.received_amount,
              totalAmount: overview?.total_amount,
              totalTransactions: overview?.total_entries,
            }}
            disabled={isLoading || transactionCount < 1}
            columnMap={ALL_TRANSACTIONS_COLUMN_MAP}
            fetchFn={getTransactions}
            querykeyFn={transactionKeys.infiniteList}
            pdfComponent={AllTransactionsPdf}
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
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </div>
          <ReportCardWrapper>
            <ReportCard
              amount={overview?.total_entries ?? 0}
              type="entries"
              description="Total Entries"
            />
            <ReportCard
              amount={overview?.total_amount ?? 0}
              description="Total Amount"
            />
            <ReportCard
              amount={overview?.received_amount ?? 0}
              description="To Receive"
            />
            <ReportCard
              amount={overview?.paid_amount ?? 0}
              description="To Give"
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
                    <TableHead>Transaction Type</TableHead>
                    <TableHead>Party Name</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Received Amount</TableHead>
                    <TableHead>Balance Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={6} />
                  ) : (
                    transactionData?.map(
                      ({
                        idx,
                        party_details,
                        date,
                        type_name,
                        number,
                        total_amount,
                        balance_amount,
                        used_amount,
                      }) => (
                        <TableRow key={idx}>
                          <TableCell>
                            {date ? (
                              <Tooltip>
                                <TooltipTrigger>
                                  {formatDate(date, "MMM dd, yyyy")}
                                </TooltipTrigger>
                                <TooltipContent
                                  title={formatDate(date, "dd MMM yyyy h:mm a")}
                                />
                              </Tooltip>
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}
                          </TableCell>
                          <TableCell>
                            {type_name ? (
                              <TextHoverCard
                                text={`${type_name} ${
                                  number ? `#${number}` : ""
                                }`}
                              />
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}{" "}
                          </TableCell>
                          <TableCell>
                            {party_details?.name ? (
                              <TextHoverCard text={party_details.name} />
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}
                          </TableCell>
                          <TableCell>
                            {Number(total_amount)
                              ? currencyFormatter(total_amount)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                          <TableCell>
                            {Number(used_amount)
                              ? currencyFormatter(used_amount)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                          <TableCell>
                            {Number(balance_amount)
                              ? currencyFormatter(balance_amount)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                        </TableRow>
                      )
                    )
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

const TransactionRow = () => {
  const router = useRouter();
  const [isPaymentDialogOpen,setPaymentDialogOpen] = useState(false);
  return (
  <>

  </>
  )
}

export { AllTransactionsReportSection };
