import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { Fragment, useState } from "react";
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
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import {
  partyReportsKeys,
  useReportsPartyStatementOverview,
  useReportsPartyStatements,
} from "@/features/reports/queries-mutations";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { format } from "date-fns";
import { DateTooltip } from "@/components/date-tooltip";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportsPartyCombobox } from "./reports-party-combobox";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { PartyStatementPdf } from "./party-statement-pdf";
import { getReportsPartyStatement } from "@/features/reports/services";
import { keepPreviousData } from "@tanstack/react-query";
import { TextHoverCard } from "@/components/hover-cards";
import { useRouter } from "next/router";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { NextSeo } from "next-seo";
import { useBusinessStore } from "@/stores/business";
import { formatDateToISOWithTime } from "@/utils";

const PARTY_STATEMENT_COLUMN_MAP = [
  { column: "Date", accessor: (value) => value?.date, type: "date" },
  {
    column: "Transaction",
    accessor: (value) => `${value?.type_title}`,
  },
  {
    column: "Remarks",
    accessor: (value) => `${value?.note ?? ""}`,
  },
  {
    column: "Bill No",
    accessor: (value) =>
      value?.manual_number
        ? `${value.manual_number}`
        : value?.number
          ? `${value.number}`
          : "",
  },
  {
    column: "Total",
    accessor: (value) => Math.abs(value?.total_amount ?? 0),
    type: "amount",
  },
  {
    column: "Rec/Paid",
    accessor: (value) =>
      value?.type === "party-opening-balance"
        ? 0
        : value?.debit > 0
          ? value.debit
          : (value?.credit ?? 0),
    type: "amount",
  },
  {
    column: "Due",
    accessor: (value) =>
      value?.type === "payment-in" || value?.type === "payment-out"
        ? 0
        : Math.abs(value?.balance_amount ?? 0),
    type: "amount",
  },
  {
    column: "Running Balance",
    accessor: (value) => value?.running_total ?? 0,
    type: "amount",
  },
];

const PartyStatementReportSection = () => {
  const router = useRouter();
  const initialId = router?.query?.partyId;
  const initialName = router?.query?.partyName;
  const initialAddress = router?.query?.partyAddress || "";
  const initialPhoneNumber = router?.query?.partyPhoneNumber || "";
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const [party, setParty] = useState(
    initialId && initialName
      ? {
          idx: initialId,
          name: initialName,
          address: initialAddress,
          phone_number: initialPhoneNumber,
        }
      : "",
  );

  const filterObj = {
    page_size: 10,
    party: party?.idx || null,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsPartyStatements(
      {
        ...filterObj,
      },
      { enabled: !!party?.idx, placeholderData: keepPreviousData },
    );

  const { data: overview } = useReportsPartyStatementOverview(
    {
      ...filterObj,
    },
    {
      enabled: !!party?.idx,
    },
  );

  const { data: paymentMethods } = usePaymentAccounts();

  const partiesCount = data?.pages?.[0]?.count ?? 0;
  const partiesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: partiesData?.length,
      totalDbRowCount: partiesCount,
    });

  const showRemarksColumn = partiesData?.some((item) => item.note);

  console.log({
    partyName: party?.name,
    totalEntries: partiesCount,
    fromDate: selectedDate?.from,
    toDate: selectedDate?.to,
    totalSales: overview?.total_sales,
    totalPurchases: overview?.total_purchases,
    moneyIn: overview?.total_money_in,
    moneyOut: overview?.total_money_out,
    balance: overview?.balance,
  });

  return (
    <>
      <NextSeo
        title={`Party Statement ${party?.name ? `of ${party.name}` : ""}`}
      />
      <div className="h-full pb-6">
        <div className="space-y-4">
          <ReportSectionHeaders
            count={partiesCount}
            title="Party Statement"
            fileName={`${party?.name}_Statement`}
            filterObj={filterObj}
            disabled={isLoading || partiesCount < 1}
            pdfProps={{
              partyName: party?.name,
              partyPhoneNumber: party?.phone_number,
              partyAddress: party?.address,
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
            <ReportsPartyCombobox
              value={party}
              onChange={setParty}
              autoFocus={!party?.idx}
            />
            <DateRangeFilter
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </div>
          {party?.idx && (
            <ReportCardWrapper count={partiesCount}>
              <ReportCard
                amount={Math.abs(overview?.balance ?? 0)}
                amountClassName={
                  overview?.balance >= 0 ? "text-primary" : "text-error"
                }
                description={
                  overview?.balance >= 0 ? "Total Receivable" : "Total Payable"
                }
              />

              {isPersonalFinance ? null : (
                <Fragment>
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
                </Fragment>
              )}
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
              onTableContainerScroll={fetchMoreOnBottomReached}
            >
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Transaction</TableHead>
                  {showRemarksColumn && <TableHead>Remarks</TableHead>}
                  <TableHead>Total</TableHead>
                  <TableHead>Rec/Paid</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Running Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton col={6} />
                ) : (
                  partiesData?.map((transaction) => (
                    <TransactionRow
                      key={transaction.idx}
                      showRemarksColumn={showRemarksColumn}
                      transaction={transaction}
                      paymentMethods={paymentMethods}
                      overviewBalance={overview?.balance}
                    />
                  ))
                )}
                {isFetchingNextPage && <TableSkeleton row={10} col={6} />}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </>
  );
};

const TransactionRow = ({ transaction, showRemarksColumn, paymentMethods }) => {
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <TransactionRowWrapper
      transaction={transaction}
      paymentMethods={paymentMethods}
    >
      <TableCell>
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell className="max-w-44">
        {transaction?.type_title
          ? `${transaction.type_title} ${
              transaction?.number
                ? `#${
                    transaction.manual_number
                      ? transaction.manual_number
                      : transaction.number
                  }`
                : ""
            }`
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      {showRemarksColumn && (
        <TableCell className="max-w-32">{transaction?.note}</TableCell>
      )}
      <TableCell>
        {transaction?.total_amount
          ? currencyPositionFormatter(Math.abs(transaction.total_amount ?? 0))
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.type === "opening-balance" ||
        transaction?.type === "party-opening-balance"
          ? TABLE_FALLBACK_TEXT
          : transaction?.debit > 0
            ? currencyPositionFormatter(transaction.debit ?? 0)
            : transaction?.credit > 0
              ? currencyPositionFormatter(transaction.credit ?? 0)
              : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.type === "payment-in" ||
        transaction?.type === "payment-out"
          ? TABLE_FALLBACK_TEXT
          : transaction?.balance_amount
            ? currencyPositionFormatter(
                Math.abs(transaction.balance_amount ?? 0),
              )
            : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell
        className={
          transaction?.running_total > 0
            ? "text-primary"
            : transaction?.running_total < 0
              ? "text-error"
              : ""
        }
      >
        {currencyPositionFormatter(Math.abs(transaction?.running_total ?? 0))}
      </TableCell>
    </TransactionRowWrapper>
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
];

export { PartyStatementReportSection };
