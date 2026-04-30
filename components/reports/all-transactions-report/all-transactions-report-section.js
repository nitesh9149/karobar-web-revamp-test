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
import { t } from "i18next";
import { formatDateToISOWithTime, getManualOrNumber } from "@/utils";
import { getTransferBalanceMssg } from "@/features/reports/utils";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";

export const TRANSACTION_TYPES = [
  "sale",
  "sale-return",
  "purchase",
  "purchase-return",
];

export function getNameFromTransactionType(
  {
    type,
    category_title,
    category_name,
    party_name,
    party_details,
    from_account_name,
    to_account_name,
  },
  t,
) {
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
      // Translate following trans key.
      // Here we are using "t" from i18next so
      // user of this function need to make sure
      // that this function run's whenever translation
      // get's changed. One way of doing so is by just reading
      // currently resolved language from useTranslation()
      return t(TRANSACTION_PARTY_NAME_MAP[type]);
    }
  } else {
    return party_details?.name || party_name || TABLE_FALLBACK_TEXT;
  }
}

export const TRANSACTION_PARTY_NAME_MAP = {
  sale: "cashSale",
  "sale-return": "cashSaleReturn",
  "purchase-return": "cashPurchaseReturn",
  purchase: "cashPurchase",
};

export const TRANSACTIONS_URL_MAP = {
  sale: "sales-invoices",
  purchase: "purchase",
  "sale-return": "sales-return",
  "purchase-return": "purchase-return",
  estimate: "quotations",
};

const AllTransactionsReportSection = ({ type }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(sortOptions[0].value);
  const [party, setParty] = useState(null);
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const translateTypeWithNumber = useTranslatedTypeWithNumber();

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

  const ALL_TRANSACTIONS_COLUMN_MAP = [
    {
      type: "date",
      column: "date",
      accessor: (value) => value?.date,
    },
    {
      column: "transactionType",
      accessor: (value) =>
        translateTypeWithNumber({
          type: value.type,
          number: value.number,
          manualNumber: value.manual_number,
        }),
    },
    {
      column: "billNo",
      accessor: (value) =>
        getManualOrNumber(value.manual_number, value.number, false),
    },
    {
      column: "name",
      accessor: (value) => getNameFromTransactionType(value, t),
    },
    {
      type: "amount",
      column: "totalAmount",
      accessor: (value) => value?.total_amount,
    },
    {
      type: "amount",
      column: "receivedAmount",
      accessor: (value) => value?.used_amount,
    },
    {
      type: "amount",
      column: "balanceAmount",
      accessor: (value) =>
        TRANSACTION_TYPES?.includes(value?.type) && value?.balance_amount,
    },
  ];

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
            title="allTransactionsReport"
            count={transactionCount}
            filterObj={filterObj}
            pdfProps={{
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              totalTransactions: transactionCount,
              transactionType: t(
                reportTransactionTypes?.find(
                  ({ value }) => value === selectedType,
                )?.label || "allTransactions",
              ),
              partyName: party?.name,
              totalSales: overview?.total_sales,
              totalPurchases: overview?.total_purchases,
              totalPaymentsIn: overview?.payment_in,
              totalPaymentsOut: overview?.payment_out,
              totalIncomes: overview?.total_incomes,
              totalExpenses: overview?.total_expenses,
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
                placeholder={`${t("search")}...`}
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
                <SelectValue placeholder={t("allTransactions")} />
              </SelectTrigger>
              <SelectContent>
                {reportTransactionTypes?.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {t(label)}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>

            <ReportsPartyCombobox
              value={party}
              autoFocus={false}
              onChange={setParty}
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
                  {t("sortBy")}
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
                      {t(label)}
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
                  description={t("totalSales")}
                  info={`${t("sales")} - ${t("salesReturn")}`}
                />
                <ReportCard
                  amount={overview?.total_purchases ?? 0}
                  description="totalPurchases"
                  info={`${t("purchase")} - ${t("purchaseReturn")}`}
                />
              </Fragment>
            )}
            <ReportCard
              amount={overview?.payment_in ?? 0}
              description="totalPaymentsIn"
            />
            <ReportCard
              amount={overview?.payment_out ?? 0}
              description="totalPaymentsOut"
            />
            <ReportCard
              amount={overview?.total_incomes ?? 0}
              description="totalIncomes"
            />
            <ReportCard
              amount={overview?.total_expenses ?? 0}
              description="totalExpenses"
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
                    <TableHead>{t("date")}</TableHead>
                    <TableHead>
                      {t("transaction")} {t("type")}
                    </TableHead>
                    <TableHead>{t("name")}</TableHead>
                    <TableHead>{t("totalAmount")}</TableHead>
                    <TableHead>
                      {t("recSlashPaid")} {t("amount")}
                    </TableHead>
                    <TableHead>
                      {t("balance")} {t("amount")}
                    </TableHead>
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

  const translatedTypeWithNo = useTranslatedTypeWithNumber()({
    type: transaction.type,
    number: transaction.number,
    manualNumber: transaction.manual_number,
  });
  const { t } = useTranslation();

  // console.log({
  //   type: transaction.type,
  //   name: getNameFromTransactionType(transaction),
  // });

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
        {translatedTypeWithNo || TABLE_FALLBACK_TEXT}{" "}
      </TableCell>
      <TableCell className="max-w-48">
        {getNameFromTransactionType(transaction, t)}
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
    label: "latest",
    value: "-date",
  },
  {
    label: "oldest",
    value: "date",
  },
  {
    label: "amountLowToHigh",
    value: "abs_total_amount",
  },

  {
    label: "amountHighToLow",
    value: "-abs_total_amount",
  },
];

export { AllTransactionsReportSection, TransactionRow };
