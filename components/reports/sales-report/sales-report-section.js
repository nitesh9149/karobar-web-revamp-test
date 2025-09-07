import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useCallback, useEffect, useState } from "react";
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
import { NotFoundSection } from "../not-found-section";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { keepPreviousData } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { UnfoldIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import {
  formatDateToISOWithTime,
  getManualOrNumber,
  getTransactionStatusTransKey,
} from "@/utils";
import {
  transactionKeys,
  useInfiniteTransactions,
  useTransactionReportsOverview,
} from "@/features/transaction/queries-mutations";
import { ReportSectionHeaders } from "../report-section-headers";
import { getTransactions } from "@/features/transaction/services";
import { SalesPdf } from "./sales-pdf";
import { DateTooltip } from "@/components/date-tooltip";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import mixpanel from "@/lib/mixpanel";
import {
  TRANSACTION_STATUS_BADGE_INTENT_MAPPING,
  TRANSACTION_TYPE,
} from "@/features/transaction/constants";
import { useTranslation } from "@/lib/next-i18next";

const SALES_TYPE_TITLE_MAP = {
  sale: "sales",
  purchase: "purchase",
  "sale-return": "salesReturn",
  "purchase-return": "purchaseReturn",
};

export function getTransactionTypeInvoiceHeaderTransKey(type) {
  if (type === "sale") {
    return "invoiceNo";
  } else if (type === "purchase") {
    return "billNo";
  } else {
    return "returnNo";
  }
}

const SalesReportSection = ({ type = "sale" }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(salesStatusTypes[0].value);
  const [sortBy, setSortBy] = useState(salesReportSortOptions[0].value);

  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const debouncedSearch = useDebounce(search);

  const filterObj = {
    type,
    search: debouncedSearch,
    page_size: 10,
    end_date: formatDateToISOWithTime(selectedDate.to, false),
    start_date: formatDateToISOWithTime(selectedDate.from),
    invoice_status: status === salesStatusTypes[0]?.value ? null : status,
    ordering: sortBy === salesReportSortOptions[0]?.value ? null : sortBy,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteTransactions(
      { ...filterObj },
      {
        placeholderData: keepPreviousData,
      },
    );

  const { data: overview } = useTransactionReportsOverview({
    ...filterObj,
    type,
  });

  const salesCount = data?.pages?.[0]?.count ?? 0;
  const salesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: salesData?.length,
      totalDbRowCount: salesCount,
    });

  useEffect(() => {
    if (debouncedSearch) {
      mixpanel.trackViewReportFilters({ type, search: debouncedSearch });
    }
  }, [debouncedSearch, type]);

  const getSalesTypeColumns = useCallback(
    (type) => [
      {
        column: getTransactionTypeInvoiceHeaderTransKey(type),
        accessor: (value) => value?.manual_number || value?.number,
      },
      {
        column: "partyName",
        accessor: (value) =>
          value?.party_details?.name ||
          t(TRANSACTION_PARTY_NAME_MAP[value?.type]),
      },
      {
        type: "date",
        column: "date",
        accessor: (value) => value?.date,
      },
      {
        type: "amount",
        column: "totalAmount",
        accessor: (value) => value?.total_amount,
      },
      {
        column: ["sale", "purchase-return"].includes(type)
          ? "receivedAmount"
          : "paidAmount",
        accessor: (value) => value?.used_amount,
        type: "amount",
      },
      {
        type: "amount",
        column: "balanceAmount",
        accessor: (value) => value?.balance_amount,
      },
    ],
    [t],
  );

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <ReportSectionHeaders
            count={salesCount}
            type={type}
            title={t("reportFill", { text: t(SALES_TYPE_TITLE_MAP[type]) })}
            filterObj={filterObj}
            pdfProps={{
              type,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              unpaid: overview?.unpaid_amount,
              received: overview?.received_amount,
              paid: overview?.paid_amount,
              totalAmount: overview?.total_amount,
              totalTransactions: overview?.count,
            }}
            disabled={isLoading || salesCount < 1}
            columnMap={getSalesTypeColumns(type)}
            pdfComponent={SalesPdf}
            fetchFn={getTransactions}
            querykeyFn={transactionKeys.infiniteList}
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
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                mixpanel.trackViewReportFilters({ type, status: value });
              }}
            >
              <SelectTrigger intent="outline">
                <SelectValue placeholder={t("allStatus")} />
              </SelectTrigger>
              <SelectContent>
                {salesStatusTypes?.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {t(label)}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter
              showFiscalYear
              selected={selectedDate}
              onSelect={(range) => {
                setSelectedDate(range);
                mixpanel.trackViewReportFilters({ type, dateRange: range });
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
                  {salesReportSortOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={label} value={value}>
                      {t(label)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <ReportCardWrapper count={salesCount}>
            <ReportCard
              type="entries"
              amount={overview?.count ?? 0}
              description={`${t("total")} ${t(SALES_TYPE_TITLE_MAP[type])}`}
            />
            <ReportCard
              amount={overview?.total_amount ?? 0}
              description={`${t("total")} ${t(SALES_TYPE_TITLE_MAP[type])} ${t("amount")}`}
            />
            {["sale", "purchase-return"].includes(type) ? (
              <ReportCard
                amount={overview?.received_amount ?? 0}
                description="receivedAmount"
              />
            ) : (
              <ReportCard
                amount={overview?.paid_amount ?? 0}
                description="paidAmount"
              />
            )}
            <ReportCard
              amount={overview?.unpaid_amount ?? 0}
              description="unpaidAmount"
            />
          </ReportCardWrapper>
          <div>
            {!isLoading && salesCount < 1 ? (
              <NotFoundSection />
            ) : (
              <Table
                ref={tableContainerRef}
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      {t(getTransactionTypeInvoiceHeaderTransKey(type))}
                    </TableHead>
                    <TableHead>{t("partyName")}</TableHead>
                    <TableHead>
                      {t(
                        [
                          TRANSACTION_TYPE.sale,
                          TRANSACTION_TYPE.purchase,
                        ].includes(type)
                          ? "date"
                          : "returnDate",
                      )}
                    </TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>{t("totalAmount")}</TableHead>

                    <TableHead>
                      {t(
                        [
                          TRANSACTION_TYPE.sale,
                          TRANSACTION_TYPE.purchaseReturn,
                        ].includes(type)
                          ? "receivedAmount"
                          : "paidAmount",
                      )}
                    </TableHead>
                    <TableHead>{t("balanceAmount")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={7} />
                  ) : (
                    salesData?.map((transaction) => (
                      <TransactionRow
                        key={transaction.idx}
                        transaction={transaction}
                      />
                    ))
                  )}
                  {isFetchingNextPage && <TableSkeleton row={10} col={4} />}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const TransactionRow = ({ transaction }) => {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  const statusTransKey = getTransactionStatusTransKey(
    transaction?.total_amount,
    transaction?.used_amount,
  );
  const badgeIntent = TRANSACTION_STATUS_BADGE_INTENT_MAPPING[statusTransKey];
  return (
    <TransactionRowWrapper transaction={transaction}>
      <TableCell>
        {getManualOrNumber(transaction.manual_number, transaction.number)}
      </TableCell>
      <TableCell className="max-w-48">
        {transaction?.party_details?.name ||
          t(TRANSACTION_PARTY_NAME_MAP[transaction?.type]) ||
          TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell>
        <Badge intent={badgeIntent}>{t(statusTransKey)}</Badge>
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
    </TransactionRowWrapper>
  );
};

const salesStatusTypes = [
  { label: "allStatus", value: "all" },
  { label: "paid", value: "paid" },
  { label: "unpaid", value: "unpaid" },
  { label: "partiallyPaid", value: "partial" },
];

const salesReportSortOptions = [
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
    value: "total_amount",
  },

  {
    label: "amountHighToLow",
    value: "-total_amount",
  },
];

export { SalesReportSection, SALES_TYPE_TITLE_MAP };
