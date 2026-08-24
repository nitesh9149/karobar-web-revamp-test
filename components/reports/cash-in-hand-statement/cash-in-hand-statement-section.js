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
  useReportsCashStatement,
  useReportsCashStatementOverview,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { getReportsCashStatment } from "@/features/reports/services";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { CashInHandPdf } from "./cash-in-hand-pdf";
import { DateTooltip } from "@/components/date-tooltip";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import mixpanel from "@/lib/mixpanel";
import { formatDateToISOWithTime } from "@/utils";
import { getTransferBalanceMssg } from "@/features/reports/utils";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useTranslation } from "@/lib/next-i18next";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { BodySm } from "@/components/ui/typography";

const CASH_STATEMENT_COLUMN_MAP = [
  { column: "date", accessor: (value) => value?.date, type: "date" },
  {
    column: "particular",
    accessor: ({
      type,
      type_title,
      from_account_name,
      to_account_name,
      category_title,
      party_name,
    }) => {
      if (type === TRANSACTION_TYPE.transferBalance) {
        return getTransferBalanceMssg(from_account_name, to_account_name);
      }

      if (type !== TRANSACTION_TYPE.expense) return type_title;

      const category = category_title ? ` - ${category_title}` : "";
      const party = party_name ? ` (${party_name})` : "";

      return `${type_title}${category}${party}`;
    },
  },
  {
    column: "billNo",
    accessor: (value) =>
      value?.manual_number
        ? `${value.manual_number}`
        : value?.number
          ? `${value.number}`
          : "",
  },
  { column: "notesSlashRemarks", accessor: (value) => value?.note },
  {
    type: "amount",
    column: "moneyIn",
    accessor: (value) => Math.abs(value?.money_in ?? 0),
  },
  {
    type: "amount",
    column: "moneyOut",
    accessor: (value) => Math.abs(value?.money_out ?? 0),
  },
  {
    type: "amount",
    column: "balance",
    accessor: (value) => value?.total ?? 0,
  },
];

const CashInHandReportSection = ({ type }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsCashStatement(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData },
    );

  const { data: overview } = useReportsCashStatementOverview({ ...filterObj });
  const { data: paymentMethods } = usePaymentAccounts();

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
    if (debouncedSearch && type) {
      mixpanel.trackViewReportFilters({ type, search: debouncedSearch });
    }
  }, [debouncedSearch, type]);

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          count={salesCount}
          title="cashInHandStatement"
          filterObj={filterObj}
          disabled={isLoading || salesCount < 1}
          pdfProps={{
            totalEntries: salesCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            totalAmount: overview?.total_amount,
          }}
          columnMap={CASH_STATEMENT_COLUMN_MAP}
          fetchFn={getReportsCashStatment}
          querykeyFn={cashRelatedReportKeys.cashStatementInfiniteList}
          pdfComponent={CashInHandPdf}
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
          <DateRangeFilter
            selected={selectedDate}
            onSelect={(range) => {
              setSelectedDate(range);
              mixpanel.trackViewReportFilters({ type, dateRange: range });
            }}
          />
        </div>
        <ReportCardWrapper count={salesCount}>
          <ReportCard
            description="closingBalance"
            amount={overview?.total_amount ?? 0}
          />
        </ReportCardWrapper>
        {!isLoading && salesCount < 1 ? (
          <NotFoundSection />
        ) : (
          <Table
            ref={tableContainerRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>{t("date")}</TableHead>
                <TableHead>{t("particular")}</TableHead>
                <TableHead>{t("notesSlashRemarks")}</TableHead>
                <TableHead>{t("moneyIn")}</TableHead>
                <TableHead>{t("moneyOut")}</TableHead>
                <TableHead>{t("balance")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={6} />
              ) : (
                salesData?.map((transaction) => (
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
  );
};

const TransactionRow = ({ transaction, paymentMethods }) => {
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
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
        {transaction.type === TRANSACTION_TYPE.transferBalance
          ? getTransferBalanceMssg(
              transaction.from_account_name,
              transaction.to_account_name,
            )
          : `${translateTypeWithNumber({
              type: transaction.type,
              manualNumber: transaction.manual_number,
              number: transaction.number,
            })} ${transaction?.type === TRANSACTION_TYPE.expense ? `- ${transaction?.category_title}` : ``} `}

        {/* {transaction?.type === TRANSACTION_TYPE.expense &&
          transaction?.party_name && (
            <BodySm className="mt-1">{` ${transaction.party_name}`}</BodySm>
          )} */}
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
          ? currencyPositionFormatter(Math.abs(transaction.money_in))
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.money_out
          ? currencyPositionFormatter(Math.abs(transaction.money_out))
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {currencyPositionFormatter(transaction?.total ?? 0)}
      </TableCell>
    </TransactionRowWrapper>
  );
};

export { CashInHandReportSection };
