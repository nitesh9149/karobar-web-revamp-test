import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { Fragment, useEffect, useState } from "react";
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
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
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
import { DateTooltip } from "@/components/date-tooltip";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import mixpanel from "@/lib/mixpanel";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { UnfoldIcon } from "@/components/icons";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportsPartyCombobox } from "../party-statement/reports-party-combobox";
import { formatDateToISOWithTime } from "@/utils";
import { useBusinessStore } from "@/stores/business";

export const TRANSACTION_TYPES = [
  "sale",
  "sale-return",
  "purchase",
  "purchase-return",
];

export function getNameFromTransactionType({
  type,
  category_title,
  category_name,
  party_name,
  party_details,
  from_account_name,
  to_account_name,
}) {
  if (
    (type === "income" || type === "expense") &&
    (category_title || category_name)
  ) {
    return category_title || category_name;
  } else if (
    (type === "add-money" || type === "reduce-money") &&
    from_account_name
  ) {
    return from_account_name;
  } else if (TRANSACTION_TYPES.includes(type)) {
    if (party_name || party_details?.name) {
      return party_name || party_details.name;
    } else {
      return TRANSACTION_PARTY_NAME_MAP[type];
    }
  } else {
    return party_details?.name || party_name || TABLE_FALLBACK_TEXT;
  }
}

const ALL_TRANSACTIONS_COLUMN_MAP = [
  {
    column: "Date",
    accessor: (value) => value?.date,
    type: "date",
  },
  {
    column: "Transaction Type",
    accessor: (value) => `${value?.type_name}`,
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
    column: "Name",
    accessor: (value) => getNameFromTransactionType(value),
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
    accessor: (value) =>
      TRANSACTION_TYPES?.includes(value?.type) && value?.balance_amount,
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

const AllTransactionsReportSection = ({ type }) => {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(sortOptions[0].value);
  const [party, setParty] = useState(null);
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const [selectedType, setSelectedType] = useState(
    reportTransactionTypes[0].value,
  );

  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const debouncedSearch = useDebounce(search);

  const filterObj = {
    type: selectedType === "all" ? "" : selectedType,
    search: debouncedSearch,
    page_size: 10,
    exclude_party_opening_balance: true,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
    ordering: sortBy,
    party: party?.idx || null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteTransactions({ ...filterObj });

  const transactionCount = data?.pages?.[0]?.count ?? 0;
  const transactionData = data?.pages.flatMap((page) => page.results);

  const { data: overview } = useAllTransactionReportsOverview({
    ...filterObj,
  });

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: transactionData?.length,
      totalDbRowCount: transactionCount,
    });

  const { data: paymentMethods } = usePaymentAccounts();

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
            count={transactionCount}
            title="All Transactions Report"
            filterObj={filterObj}
            pdfProps={{
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              totalTransactions: transactionCount,
              transactionType:
                reportTransactionTypes?.find(
                  ({ value }) => value === selectedType,
                )?.label || "All Transactions",
              partyName: party?.name,
              totalSales: overview?.total_sales,
              totalPurchases: overview?.total_purchases,
              totalPaymentsIn: overview?.payment_in,
              totalPaymentsOut: overview?.payment_out,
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
                size="slim"
                value={search}
                placeholder="Search..."
                onValueChange={(value) => setSearch(value)}
              />
            </div>
            <Select
              value={selectedType}
              onValueChange={(transactionType) => {
                setSelectedType(transactionType);
                mixpanel.trackViewReportFilters({ type, transactionType });
              }}
            >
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

            <ReportsPartyCombobox
              value={party}
              onChange={setParty}
              autoFocus={false}
            />

            <DateRangeFilter
              selected={selectedDate}
              onSelect={(range) => {
                setSelectedDate(range);
                mixpanel.trackViewReportFilters({
                  type,
                  dateRange: selectedDate,
                });
              }}
            />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="2"
                  intent="outline"
                  className="md:ml-auto"
                  iconStart={UnfoldIcon}
                >
                  Sort By
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-52" align="end">
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={(value) => {
                    setSortBy(value);
                    mixpanel.trackViewReportFilters({ type, sortBy: value });
                  }}
                >
                  {sortOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={label} value={value}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <ReportCardWrapper count={transactionCount}>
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
              amount={overview?.payment_in ?? 0}
              description="Total Payments In"
            />
            <ReportCard
              amount={overview?.payment_out ?? 0}
              description="Total Payments Out"
            />
          </ReportCardWrapper>

          <div>
            {!isLoading && transactionCount < 1 ? (
              <NotFoundSection />
            ) : (
              <Table
                ref={tableContainerRef}
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Transaction Type</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Rec/Paid Amount</TableHead>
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
  const currencyFormatter = useCurrencyPositionFormatter();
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
      <TableCell className="max-w-44 break-words">
        {transaction?.type_name
          ? `${transaction.type_name} ${
              transaction?.manual_number
                ? `#${transaction.manual_number}`
                : transaction?.number
                  ? `#${transaction.number}`
                  : ""
            }`
          : TABLE_FALLBACK_TEXT}{" "}
      </TableCell>
      <TableCell className="max-w-48">
        {getNameFromTransactionType(transaction)}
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
        {Number(transaction?.balance_amount) &&
        TRANSACTION_TYPES?.includes(transaction?.type)
          ? currencyFormatter(transaction.balance_amount)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
    </TransactionRowWrapper>
  );
};

const sortOptions = [
  {
    label: "Latest",
    value: "-date",
  },
  {
    label: "Oldest",
    value: "date",
  },
  {
    label: "Amount: Low to High",
    value: "abs_total_amount",
  },

  {
    label: "Amount: High to Low",
    value: "-abs_total_amount",
  },
];

export { AllTransactionsReportSection, TransactionRow };
