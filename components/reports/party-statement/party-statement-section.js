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
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import { Dialog } from "@/components/ui/dialog";
import {
  PaymentDialogContent,
  PaymentForm,
} from "@/components/sales/payment/payment-form";
import { useRouter } from "next/router";
import { TRANSACTIONS_URL_MAP } from "../all-transactions-report/all-transactions-report-section";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

const PARTY_STATEMENT_COLUMN_MAP = [
  { column: "Date", accessor: (value) => value?.date, type: "date" },
  {
    column: "Transaction Type",
    accessor: (value) =>
      `${value?.type_title} ${value?.number ? `#${value.number}` : ""}`,
  },
  {
    column: "Debit",
    accessor: (value) => value?.money_out,
    type: "amount",
  },
  {
    column: "Credit",
    accessor: (value) => value?.money_in,
    type: "amount",
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
    type: "amount",
  },
];

const PartyStatementReportSection = () => {
  const [type, setType] = useState("all");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const [party, setParty] = useState("");
  const filterObj = {
    page_size: 10,
    type: type === "all" ? null : type,
    party: party?.idx || null,
    start_date: selectedDate?.from
      ? format(selectedDate.from, "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to ? format(selectedDate.to, "yyyy-MM-dd") : null,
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
          <ReportCardWrapper count={partiesCount}>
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
                partiesData?.map((transaction) => (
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
  );
};

const TransactionRow = ({ transaction, paymentMethods }) => {
  const router = useRouter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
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
          {transaction?.date ? <DateTooltip date={transaction.date} /> : null}
        </TableCell>
        <TableCell>
          {transaction?.type_title ? (
            <TextHoverCard
              text={`${transaction.type_title} ${
                transaction?.number ? `#${transaction.number}` : ""
              }`}
            />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>
          {transaction?.money_out
            ? currencyPositionFormatter(transaction.money_out ?? 0)
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {transaction?.money_in
            ? currencyPositionFormatter(transaction.money_in ?? 0)
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {transaction?.total_amount
            ? currencyPositionFormatter(transaction.total_amount ?? 0)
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
            paymentDetails={transaction}
            deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
            setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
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
            editMode={true}
            initialDisableField
            deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
            setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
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
