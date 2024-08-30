"use client";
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
import { NotFoundSection } from "../not-found-section";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import {
  partyReportsKeys,
  useReportsPartyStatementOverview,
  useReportsPartyStatements,
} from "@/features/reports/queries-mutations";
import { DateRangeFilter } from "@/components/date-range-filter";
import { format } from "date-fns";
import { DateTooltip } from "@/components/date-tooltip";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportsPartyCombobox } from "./reports-party-combobox";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { PartyStatementPdf } from "./party-statement-pdf";
import { formatReportExcelDate } from "@/utils";
import { getReportsPartyStatement } from "@/features/reports/services";
import { keepPreviousData } from "@tanstack/react-query";
import { TextHoverCard } from "@/components/hover-cards";

const PARTY_STATEMENT_COLUMN_MAP = [
  { column: "Date", accessor: (value) => formatReportExcelDate(value?.date) },
  {
    column: "Transaction Type",
    accessor: (value) =>
      `${value?.type_title} ${value?.number ? `#${value.number}` : ""}`,
  },
  {
    column: "Debit",
    accessor: (value) => value?.money_out,
  },
  {
    column: "Credit",
    accessor: (value) => value?.money_in,
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
  },
];

const PartyStatementReportSection = () => {
  const [type, setType] = useState("all");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const [party, setParty] = useState("");
  const filterObj = {
    page_size: 10,
    type: type === "all" ? null : type,
    party: party?.idx || null,
    start_date: selectedDate?.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsPartyStatements(
      {
        ...filterObj,
      },
      { enabled: !!party?.idx, placeholderData: keepPreviousData }
    );

  const { data: overview } = useReportsPartyStatementOverview(
    {
      ...filterObj,
    },
    {
      enabled: !!party?.idx,
    }
  );

  const partiesCount = data?.pages?.[0]?.count ?? 0;
  const partiesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: partiesData?.length,
      totalDbRowCount: partiesCount,
    });

  const currencyPositionFormatter = useCurrencyPositionFormatter();

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="Party Statement"
          filterObj={filterObj}
          disabled={isLoading || partiesCount < 1}
          pdfProps={{
            partyName: party?.name,
            totalEntries: partiesCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            totalSales: overview?.total_sales,
            totalPurchases: overview?.total_purchases,
            moneyIn: overview?.total_money_in,
            moneyOut: overview?.total_money_out,
            balance: overview?.balance,
          }}
          columnMap={PARTY_STATEMENT_COLUMN_MAP}
          fetchFn={getReportsPartyStatement}
          querykeyFn={partyReportsKeys.partyStatementInfiniteList}
          pdfComponent={PartyStatementPdf}
        />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <ReportsPartyCombobox value={party} onChange={setParty} />
          <Select value={type} onValueChange={setType}>
            <SelectTrigger intent="outline">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-w-[250px]">
              {itemActivityFilterOptions.map((option) => (
                <SelectItemWithItemText key={option.value} value={option.value}>
                  {option.label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        {party?.idx && (
          <ReportCardWrapper>
            <ReportCard
              amount={Math.abs(overview?.balance ?? 0)}
              amountClassName={
                overview?.balance >= 0 ? "text-primary" : "text-error"
              }
              description="Closing Balance"
            />
            <ReportCard
              amount={overview?.count ?? 0}
              description="Total Entries"
            />
            <ReportCard
              amount={overview?.total_sales ?? 0}
              description="Total Sales"
              info="Sales - Sales Return"
            />
            <ReportCard
              amount={overview?.total_purchases ?? 0}
              description="Total Purchases"
              info="Purchase - Purchase Return"
            />
            <ReportCard
              amount={overview?.total_money_in ?? 0}
              description="Money In"
            />
            <ReportCard
              amount={overview?.total_money_out ?? 0}
              description="Money Out"
            />
          </ReportCardWrapper>
        )}
        {!party?.idx ? (
          <NotFoundSection title="Select Party to View Report" />
        ) : !isLoading && partiesCount < 1 ? (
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
                <TableHead>Transaction Type</TableHead>
                <TableHead>Debit</TableHead>
                <TableHead>Credit</TableHead>
                <TableHead>Total Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={5} />
              ) : (
                partiesData?.map(
                  ({
                    idx,
                    date,
                    type_title,
                    number,
                    total_amount,
                    money_in,
                    money_out,
                  }) => (
                    <TableRow key={idx}>
                      <TableCell>
                        {date ? <DateTooltip date={date} /> : null}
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
                        {money_out
                          ? currencyPositionFormatter(money_out ?? 0)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {money_in
                          ? currencyPositionFormatter(money_in ?? 0)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {total_amount
                          ? currencyPositionFormatter(total_amount ?? 0)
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

const itemActivityFilterOptions = [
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

export { PartyStatementReportSection };
