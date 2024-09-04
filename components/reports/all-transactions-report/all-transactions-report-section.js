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
import {
  transactionKeys,
  useAllTransactionReportsOverview,
  useInfiniteTransactions,
} from "@/features/transaction/queries-mutations";
import { getTransactions } from "@/features/transaction/services";
import { AllTransactionsPdf } from "./all-transactions-pdf";
import { TextHoverCard } from "@/components/hover-cards";
import { DateTooltip } from "@/components/date-tooltip";
import { useRouter } from "next/router";
import { Dialog } from "@/components/ui/dialog";
import {
  PaymentDialogContent,
  PaymentForm,
} from "@/components/sales/payment/payment-form";
import {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
} from "@/features/income-expense/components/add-edit-income-expense-form";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

const ALL_TRANSACTIONS_COLUMN_MAP = [
  {
    column: "Date",
    accessor: (value) => value?.date,
    type: "date",
  },
  {
    column: "Transaction Type",
    accessor: (value) =>
      `${value?.type_name} ${value?.number ? `#${value.number}` : ""}`,
  },
  {
    column: "Party Name",
    accessor: (value) =>
      value?.party_details?.name
        ? value.party_details.name
        : TRANSACTION_PARTY_NAME_MAP[value?.type] || "",
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
    type: "amount",
  },
  {
    column: "Received Amount",
    accessor: (value) => value?.used_amount,
    type: "amount",
  },
  {
    column: "Balance Amount",
    accessor: (value) => value?.balance_amount,
    type: "amount",
  },
];

export const TRANSACTION_PARTY_NAME_MAP = {
  sale: "Cash Sale",
  "sale-return": "Cash Sale Return",
  "purchase-return": "Cash Purchase Return",
  purchase: "Cash Purchase",
};

export const TRANSACTIONS_URL_MAP = {
  sale: "sales-invoices",
  purchase: "purchase",
  "sale-return": "sales-return",
  "purchase-return": "purchase-return",
  estimate: "quotations",
};

const AllTransactionsReportSection = () => {
  const [search, setSearch] = useState("");
  const [type, setSelectedType] = useState(reportTransactionTypes[0].value);

  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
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

  const { data: paymentMethods } = usePaymentAccounts();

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
  const router = useRouter();
  const currencyFormatter = useCurrencyPositionFormatter();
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
          {transaction?.date ? (
            <DateTooltip date={transaction.date} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>
          {transaction?.type_name ? (
            <TextHoverCard
              text={`${transaction.type_name} ${
                transaction?.number ? `#${transaction.number}` : ""
              }`}
            />
          ) : (
            TABLE_FALLBACK_TEXT
          )}{" "}
        </TableCell>
        <TableCell>
          <TextHoverCard
            text={
              transaction?.party_details?.name
                ? transaction.party_details.name
                : TRANSACTION_PARTY_NAME_MAP[transaction?.type] ||
                  TABLE_FALLBACK_TEXT
            }
          />
        </TableCell>
        <TableCell>
          {Number(transaction?.total_amount)
            ? currencyFormatter(transaction.total_amount)
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {Number(transaction?.used_amount)
            ? currencyFormatter(transaction.used_amount)
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {Number(transaction?.balance_amount)
            ? currencyFormatter(transaction.balance_amount)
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
            deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
            setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
            paymentDetails={transaction}
            initialDisableField
            closeDialog={() => {
              setPaymentOpen(false);
            }}
          />
        </PaymentDialogContent>
      </Dialog>
      <Dialog
        hidden={deleteConfirmationDialogOpen}
        open={isIcomeExpenseOpen}
        onOpenChange={setIncomeExpenseOpen}
      >
        <IncomeExpenseDialogContent
          hidden={deleteConfirmationDialogOpen}
          editMode={true}
          type={transaction.type}
        >
          <IncomeExpenseForm
            editMode
            deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
            setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
            initialDisableField
            type={transaction?.type}
            expenseDetail={transaction}
            category={{
              idx: transaction?.category,
              name: transaction?.category_name,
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

export { AllTransactionsReportSection };
