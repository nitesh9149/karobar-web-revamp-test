import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { NotFoundSection } from "../not-found-section";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { format } from "date-fns";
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
import { getTransactionStatus } from "@/utils";
import {
  transactionKeys,
  useInfiniteTransactions,
  useTransactionReportsOverview,
} from "@/features/transaction/queries-mutations";
import { ReportSectionHeaders } from "../report-section-headers";
import { getTransactions } from "@/features/transaction/services";
import { SalesPdf } from "./sales-pdf";
import { TextHoverCard } from "@/components/hover-cards";
import { DateTooltip } from "@/components/date-tooltip";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const SALES_TYPE_TITLE_MAP = {
  sale: "Sales",
  purchase: "Purchase",
  "sale-return": "Sales Return",
  "purchase-return": "Purchase Return",
};

export function getTransactionTypeInvoiceHeader(type) {
  return `${
    type === "sale" ? "Invoice" : type === "purchase" ? "Bill" : "Return"
  } No.`;
}

const getSalesTypeColumns = (type) => [
  {
    column: getTransactionTypeInvoiceHeader(type),
    accessor: (value) =>
      value?.manual_number ? value?.manual_number : value?.number,
  },
  {
    column: "Party Name",
    accessor: (value) =>
      value?.party_details?.name
        ? value.party_details.name
        : TRANSACTION_PARTY_NAME_MAP[value?.type],
  },
  {
    column: "Date",
    accessor: (value) => value?.date,
    type: "date",
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
    type: "amount",
  },
  {
    column:
      type === "sale" || type === "purchase-retutn"
        ? "Received Amount"
        : "Paid Amount",
    accessor: (value) => value?.used_amount,
    type: "amount",
  },
  {
    column: "Balance Amount",
    accessor: (value) => value?.balance_amount,
    type: "amount",
  },
];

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
    start_date: selectedDate.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate.from
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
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

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <ReportSectionHeaders
            type={type}
            title={`${SALES_TYPE_TITLE_MAP[type]} Report`}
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
            fetchFn={getTransactions}
            querykeyFn={transactionKeys.infiniteList}
            pdfComponent={SalesPdf}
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
              selected={selectedDate}
              onSelect={(range) => {
                setSelectedDate(range);
                mixpanel.trackViewReportFilters({ type, dateRange: range });
              }}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  className="md:ml-auto"
                  size="2"
                  intent="outline"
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
              amount={overview?.count ?? 0}
              type="entries"
              description={`Total ${SALES_TYPE_TITLE_MAP[type]}`}
            />
            <ReportCard
              amount={overview?.total_amount ?? 0}
              description={`Total ${SALES_TYPE_TITLE_MAP[type]} Amount`}
            />
            {type === "sale" || type === "purchase-return" ? (
              <ReportCard
                amount={overview?.received_amount ?? 0}
                description={t("receivedAmount")}
              />
            ) : (
              <ReportCard
                amount={overview?.paid_amount ?? 0}
                description={t("paidAmount")}
              />
            )}
            <ReportCard
              amount={overview?.unpaid_amount ?? 0}
              description={t("unpaidAmount")}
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
                      {getTransactionTypeInvoiceHeader(type)}
                    </TableHead>
                    <TableHead>{t("partyName")}</TableHead>
                    <TableHead>{t("date")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                    <TableHead>{t("totalAmount")}</TableHead>
                    <TableHead>
                      {type === "sale" || type === "purchase-return"
                        ? "receivedAmount"
                        : "paidAmount"}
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
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <TransactionRowWrapper transaction={transaction}>
      <TableCell>
        {transaction?.number ? (
          <TextHoverCard
            text={
              transaction.manual_number
                ? transaction.manual_number
                : transaction.number
            }
          />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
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
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell>
        <Badge
          intent={
            getTransactionStatus(
              transaction?.total_amount,
              transaction?.used_amount,
            ) === "PAID"
              ? "primarySoft"
              : getTransactionStatus(
                    transaction?.total_amount,
                    transaction?.used_amount,
                  ) === "UNPAID"
                ? "errorSoft"
                : "cyanSoft"
          }
        >
          {getTransactionStatus(
            transaction?.total_amount,
            transaction?.used_amount,
          )}
        </Badge>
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
