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
import { NotFoundSection } from "../not-found-section";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import {
  cashRelatedReportKeys,
  useReportsCashStatement,
  useReportsCashStatementOverview,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { getReportsCashStatment } from "@/features/reports/services";
import { DateRangeFilter } from "@/components/date-range-filter";
import { format } from "date-fns";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { CashInHandPdf } from "./cash-in-hand-pdf";
import { DateTooltip } from "@/components/date-tooltip";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatReportExcelDate } from "@/utils";

const CASH_STATEMENT_COLUMN_MAP = [
  { column: "Date", accessor: (value) => formatReportExcelDate(value?.date) },
  {
    column: "Particular",
    accessor: (value) =>
      `${value?.type_title} ${value?.number ? `#${value.number}` : ""}`,
  },
  { column: "Notes/Remarks", accessor: (value) => value?.note },
  { column: "Cash In", accessor: (value) => value?.money_in },
  { column: "Cash Out", accessor: (value) => value?.money_out },
];

const CashInHandReportSection = () => {
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const [type, setType] = useState("all");
  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    type: type === "all" ? null : type,
    start_date: selectedDate?.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsCashStatement(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData }
    );

  const { data: overview } = useReportsCashStatementOverview({ ...filterObj });

  const salesCount = data?.pages?.[0]?.count ?? 0;
  const salesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: salesData?.length,
      totalDbRowCount: salesCount,
    });

  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="Cash In Hand Statement"
          filterObj={filterObj}
          disabled={isLoading || salesCount < 1}
          pdfProps={{
            totalEntries: salesCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            transaction:
              transactionTypes.find((t) => t.value === type)?.label ||
              "All Transactions",
            totalAmount: overview?.total_amount,
          }}
          columnMap={CASH_STATEMENT_COLUMN_MAP}
          fetchFn={getReportsCashStatment}
          querykeyFn={cashRelatedReportKeys.cashStatementInfiniteList}
          pdfComponent={CashInHandPdf}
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
          <Select value={type} onValueChange={setType}>
            <SelectTrigger intent="outline">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-w-[250px]">
              {transactionTypes.map((option) => (
                <SelectItemWithItemText key={option.value} value={option.value}>
                  {option.label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        <ReportCardWrapper>
          <ReportCard
            amount={overview?.total_amount ?? 0}
            description="Current Balance"
          />
        </ReportCardWrapper>
        {!isLoading && salesCount < 1 ? (
          <NotFoundSection title="No Transactions Found!" />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[400px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Particular</TableHead>
                <TableHead>Notes/Remarks</TableHead>
                <TableHead>Cash In</TableHead>
                <TableHead>Cash Out</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={5} />
              ) : (
                salesData?.map(
                  ({
                    idx,
                    date,
                    note,
                    type_title,
                    number,
                    money_in,
                    money_out,
                  }) => (
                    <TableRow key={idx}>
                      <TableCell>
                        {date ? (
                          <DateTooltip date={date} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {type_title ? (
                          <TextHoverCard
                            text={`${type_title} ${number ? `#${number}` : ""}`}
                          />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {note ? (
                          <TextHoverCard text={note} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {money_in
                          ? currencyPositionFormatter(money_in)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {money_out
                          ? currencyPositionFormatter(money_out)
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
  );
};

const transactionTypes = [
  {
    label: "All Transactions",
    value: "all",
  },
  {
    label: "Sales",
    value: "sale",
  },
  {
    label: "Purchase",
    value: "purchase",
  },
  {
    label: "Payment In",
    value: "payment-in",
  },
  {
    label: "Payment Out",
    value: "payment-out",
  },
  {
    label: "Sales Return",
    value: "sale-return",
  },
  {
    label: "Purchase Return",
    value: "purchase-return",
  },
  {
    label: "Quotation",
    value: "quotation",
  },
];

export { CashInHandReportSection };
