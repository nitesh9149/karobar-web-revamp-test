import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { DateTooltip } from "@/components/date-tooltip";
import { UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import {
  transactionKeys,
  useAllTransactionReportsOverview,
  useInfiniteTransactions,
} from "@/features/transaction/queries-mutations";
import { getTransactions } from "@/features/transaction/services";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";
import {
  useRemoteHiddenTransactionTypes,
  withoutHiddenTransactionTypes,
} from "@/hooks/use-remote-hidden-transaction-types";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { formatDateToISOWithTime, getManualOrNumber } from "@/utils";
import { useEffect, useMemo, useState } from "react";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { NotFoundSection } from "../not-found-section";
import { ReportsPartyCombobox } from "../party-statement/reports-party-combobox";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportSectionHeaders } from "../report-section-headers";
import { reportTransactionTypes } from "../static-data";
import { AllTransactionsPdf } from "./all-transactions-pdf";

export const TRANSACTION_TYPES = [
  "sale",
  "sale-return",
  "purchase",
  "purchase-return",
  "expense",
];

// The types whose balance column is filled in this report. An order's balance
// is what is still due after its advance.
export const BALANCE_AMOUNT_TRANSACTION_TYPES = [
  ...TRANSACTION_TYPES,
  "sales-order",
  "purchase-order",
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

const OVERVIEW_FIELDS_BY_TRANSACTION_TYPE = {
  sale: { amountKey: "total_amount", settledLabel: "receivedAmount" },
  purchase: { amountKey: "total_amount", settledLabel: "paidAmount" },
  "sale-return": { amountKey: "total_amount", settledLabel: "paidAmount" },
  "purchase-return": {
    amountKey: "total_amount",
    settledLabel: "receivedAmount",
  },
  "payment-in": { amountKey: "payment_in", settledLabel: null },
  "payment-out": { amountKey: "payment_out", settledLabel: null },
  income: { amountKey: "total_incomes", settledLabel: null },
  expense: { amountKey: "total_expenses", settledLabel: null },
  estimate: { amountKey: "total_estimates", settledLabel: null },
  // Nothing is settled on a delivery note, so it shows a total only.
  "delivery-note": {
    amountKey: "total_delivery_notes",
    settledLabel: null,
  },
  // An order is settled by its advance, the rest is its balance due.
  "sales-order": {
    amountKey: "total_amount",
    settledLabel: "advanceAmount",
    unsettledLabel: "balanceDue",
  },
  "purchase-order": {
    amountKey: "total_amount",
    settledLabel: "advanceAmount",
    unsettledLabel: "balanceDue",
  },
  // Staff report only — not offered in the all-transactions filter.
  "add-balance": { amountKey: "total_add_party_balance", settledLabel: null },
  "reduce-balance": {
    amountKey: "total_reduce_party_balance",
    settledLabel: null,
  },
};

const PERSONAL_FINANCE_TRANSACTION_TYPES = [
  "payment-in",
  "payment-out",
  "expense",
  "income",
];

function getTransactionTypeOptions(isPersonalFinance) {
  if (!isPersonalFinance) return reportTransactionTypes;

  const [allOption, ...singleTypeOptions] = reportTransactionTypes;

  return [
    {
      ...allOption,
      value: allOption.value.filter((value) =>
        PERSONAL_FINANCE_TRANSACTION_TYPES.includes(value),
      ),
    },
    ...singleTypeOptions.filter(({ value }) =>
      PERSONAL_FINANCE_TRANSACTION_TYPES.includes(value),
    ),
  ];
}

export function getOverviewSummaryItems({
  selectedType,
  overview,
  isPersonalFinance,
  t,
}) {
  const fields = OVERVIEW_FIELDS_BY_TRANSACTION_TYPE[selectedType];

  if (!fields) {
    return [
      {
        type: "entries",
        label: t("totalEntries"),
        value: overview?.total_entries ?? 0,
      },
      ...(isPersonalFinance
        ? []
        : [
            {
              label: t("totalSales"),
              value: overview?.total_sales ?? 0,
              info: `${t("sales")} - ${t("salesReturn")}`,
            },
            {
              label: t("totalPurchases"),
              value: overview?.total_purchases ?? 0,
              info: `${t("purchase")} - ${t("purchaseReturn")}`,
            },
          ]),
      { label: t("totalPaymentsIn"), value: overview?.payment_in ?? 0 },
      { label: t("totalPaymentsOut"), value: overview?.payment_out ?? 0 },
      { label: t("totalIncome"), value: overview?.total_incomes ?? 0 },
      { label: t("totalExpense"), value: overview?.total_expenses ?? 0 },
    ];
  }

  const { amountKey, settledLabel, unsettledLabel = "unpaidAmount" } = fields;

  return [
    {
      type: "entries",
      label: t("totalEntries"),
      value: overview?.total_entries ?? 0,
    },
    {
      label: t("totalAmount"),
      value: overview?.[amountKey] ?? 0,
    },
    ...(settledLabel
      ? [
          { label: t(settledLabel), value: overview?.received_amount ?? 0 },
          { label: t(unsettledLabel), value: overview?.unpaid_amount ?? 0 },
        ]
      : []),
  ];
}

const AllTransactionsReportSection = ({ type }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(sortOptions[0].value);
  const [party, setParty] = useState(null);
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const translateTypeWithNumber = useTranslatedTypeWithNumber();

  const hiddenTransactionTypes = useRemoteHiddenTransactionTypes();

  const transactionTypeOptions = useMemo(
    () =>
      withoutHiddenTransactionTypes(
        getTransactionTypeOptions(isPersonalFinance),
        hiddenTransactionTypes,
      ),
    [isPersonalFinance, hiddenTransactionTypes],
  );

  const [selectedType, setSelectedType] = useState(
    () => transactionTypeOptions[0].value,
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
      accessor: (value) => {
        const name = getNameFromTransactionType(value, t);

        return value?.type === "expense" && value?.party_details?.name
          ? `${name} (${value.party_details.name})`
          : name;
      },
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
        BALANCE_AMOUNT_TRANSACTION_TYPES.includes(value?.type) &&
        value?.balance_amount,
    },
  ];

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteTransactions({ ...filterObj });

  const transactionCount = data?.pages?.[0]?.count ?? 0;
  const transactionData = data?.pages.flatMap((page) => page.results);

  const { data: overview } = useAllTransactionReportsOverview({
    ...filterObj,
  });

  const summaryItems = useMemo(
    () =>
      getOverviewSummaryItems({
        selectedType,
        overview,
        isPersonalFinance,
        t,
      }),
    [selectedType, overview, isPersonalFinance, t],
  );

  const excelSummary = useMemo(
    () => summaryItems.map(({ label, value }) => ({ label, value })),
    [summaryItems],
  );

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
        <div className="h-full space-y-4">
          <ReportSectionHeaders
            title="allTransactionsReport"
            count={transactionCount}
            filterObj={filterObj}
            pdfProps={{
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              totalTransactions: transactionCount,
              transactionType: t(
                transactionTypeOptions?.find(
                  ({ value }) => value === selectedType,
                )?.label || "allTransactions",
              ),
              partyName: party?.name,
              summaryItems,
            }}
            disabled={isLoading || transactionCount < 1}
            columnMap={ALL_TRANSACTIONS_COLUMN_MAP}
            fetchFn={getTransactions}
            querykeyFn={transactionKeys.infiniteList}
            pdfComponent={AllTransactionsPdf}
            excelSummary={excelSummary}
          />

          <div className="flex flex-wrap items-start justify-start gap-3">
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
                {transactionTypeOptions?.map(({ label, value }) => (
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
            {summaryItems.map(({ label, value, info, type: cardType }) => (
              <ReportCard
                key={label}
                type={cardType ?? "cash"}
                amount={value}
                description={label}
                info={info}
              />
            ))}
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
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();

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
      <TableCell className="break-words max-w-44">
        {translatedTypeWithNo || TABLE_FALLBACK_TEXT}{" "}
      </TableCell>
      <TableCell className="max-w-48">
        {getNameFromTransactionType(transaction, t)}
        {transaction?.type === "expense" &&
          transaction?.party_details?.name && (
            <BodySm className="mt-1">{` ${transaction.party_details.name}`}</BodySm>
          )}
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
        BALANCE_AMOUNT_TRANSACTION_TYPES.includes(transaction?.type)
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
