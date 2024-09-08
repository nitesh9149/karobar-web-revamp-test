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
import { NotFoundSection } from "../not-found-section";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import {
  cashRelatedReportKeys,
  useReportsBankStatement,
  useReportsBankStatementOverview,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { getReportsBankStatment } from "@/features/reports/services";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { format } from "date-fns";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  ReportCard,
  ReportCardSkeleton,
  ReportCardWrapper,
} from "../report-card";
import { DateTooltip } from "@/components/date-tooltip";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { BankStatementPdf } from "./bank-statement-pdf";
import { Skeleton } from "@/components/ui/skeleton";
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
import { TRANSACTIONS_URL_MAP } from "../all-transactions-report/all-transactions-report-section";

const BANK_STATEMENT_COLUMN_MAP = [
  { column: "Date", accessor: (value) => value?.date, type: "date" },
  {
    column: "Particular",
    accessor: (value) =>
      `${value?.type_title} ${value?.number ? `#${value.number}` : ""}`,
  },
  { column: "Bank Name", accessor: (value) => value?.bank_name },
  { column: "Notes/Remarks", accessor: (value) => value?.note },
  { column: "Money In", accessor: (value) => value?.money_in, type: "amount" },
  {
    column: "Money Out",
    accessor: (value) => value?.money_out,
    type: "amount",
  },
];

const BankStatementReportSection = () => {
  const router = useRouter();
  const initialId = router?.query?.paymentAccountId;
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const { data: paymentMethods } = usePaymentAccounts();
  const [type, setType] = useState("all");
  const [bankAccount, setBankAccount] = useState(initialId || "");
  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    from_account: bankAccount ? bankAccount : null,
    type: type === "all" ? null : type,
    start_date: selectedDate?.from
      ? format(selectedDate.from, "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to ? format(selectedDate.to, "yyyy-MM-dd") : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsBankStatement(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData, enabled: !!bankAccount }
    );

  const { data: overview } = useReportsBankStatementOverview(
    { ...filterObj },
    { enabled: !!bankAccount }
  );

  const { data: accounts, isLoading: isAccountsLoading } = usePaymentAccounts();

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
    if (!initialId && accounts && accounts?.length > 1) {
      setBankAccount(accounts[1]?.idx);
    }
  }, [accounts, initialId]);

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="Bank Statement"
          filterObj={filterObj}
          disabled={isLoading || transactionCount < 1}
          pdfProps={{
            totalEntries: transactionCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            transaction:
              transactionTypes.find((t) => t.value === type)?.label ||
              "All Transactions",
            bankName:
              accounts?.find((account) => account?.idx === bankAccount)
                ?.account_name || "",
            totalAmount: overview?.total_amount,
          }}
          columnMap={BANK_STATEMENT_COLUMN_MAP}
          fetchFn={getReportsBankStatment}
          querykeyFn={cashRelatedReportKeys.bankStatementInfiniteList}
          pdfComponent={BankStatementPdf}
        />
        {isAccountsLoading ? (
          <div className="flex items-start justify-start flex-wrap gap-3">
            <Skeleton className="h-9 w-80 rounded-4" />
            <Skeleton className="h-9 w-[150px] rounded-4" />
            <Skeleton className="h-9 w-40 rounded-4" />
            <Skeleton className="h-9 w-24 rounded-4" />
          </div>
        ) : (
          <div className="flex items-start justify-start flex-wrap gap-3">
            <div className="w-full sm:max-w-80">
              <SearchInput
                value={search}
                onValueChange={(value) => setSearch(value)}
                size="slim"
                placeholder={`Search...`}
              />
            </div>
            <Select value={bankAccount} onValueChange={setBankAccount}>
              <SelectTrigger intent="outline" className="max-w-[150px]">
                <SelectValue placeholder="Select Bank" />
              </SelectTrigger>
              <SelectContent className="max-w-[250px]" align="start">
                {!isAccountsLoading && accounts?.length > 1 ? (
                  accounts
                    .filter((acc) => acc.account_type !== "cash")
                    .map(({ idx, account_name }) => (
                      <SelectItemWithItemText key={idx} value={idx}>
                        {account_name}
                      </SelectItemWithItemText>
                    ))
                ) : (
                  <div className="text-14 text-center">No results found</div>
                )}
              </SelectContent>
            </Select>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger intent="outline">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-w-[250px]" align="start">
                {transactionTypes.map((option) => (
                  <SelectItemWithItemText
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </div>
        )}
        <ReportCardWrapper count={transactionCount}>
          {isAccountsLoading ? (
            <ReportCardSkeleton />
          ) : (
            <ReportCard
              amount={overview?.total_amount ?? 0}
              description="Overall Balance"
            />
          )}
        </ReportCardWrapper>
        {!isLoading &&
        !isAccountsLoading &&
        (transactionCount < 1 || accounts?.length < 2) ? (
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
                <TableHead>Money In</TableHead>
                <TableHead>Money Out</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading || isAccountsLoading ? (
                <TableSkeleton col={5} />
              ) : (
                transactionData?.map((transaction) => (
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
        className={
          transaction?.type !== "balance_bd" &&
          transaction?.type !== "add-money" &&
          "cursor-pointer"
        }
        onClick={() =>
          transaction?.type === "payment-in" ||
          transaction?.type === "payment-out"
            ? setPaymentOpen(true)
            : transaction?.type === "income" || transaction?.type === "expense"
            ? setIncomeExpenseOpen(true)
            : transaction?.type === "balance_bd" ||
              transaction?.type === "add-money"
            ? null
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
          {transaction?.note ? (
            <TextHoverCard text={transaction.note} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>
          {transaction?.money_in
            ? currencyPositionFormatter(transaction.money_in)
            : TABLE_FALLBACK_TEXT}
        </TableCell>
        <TableCell>
          {transaction?.money_out
            ? currencyPositionFormatter(transaction.money_out)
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
            deleteConfirmationDialogOpen={deleteConfirmationDialogOpen}
            setDeleteConfirmationDialogOpen={setDeleteConfirmationDialogOpen}
            paymentDetails={transaction}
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

export { BankStatementReportSection };
