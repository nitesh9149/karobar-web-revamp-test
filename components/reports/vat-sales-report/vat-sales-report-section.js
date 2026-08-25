import { SearchInput } from "@/components/ui/input";
import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  useReportsVATSale,
  useReportsVATSaleOverview,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { getReportsVATSale } from "@/features/reports/services";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { VATSalesPdf } from "./vat-sales-pdf";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { DateTooltip } from "@/components/date-tooltip";
import mixpanel from "@/lib/mixpanel";
import { formatDateToISOWithTime } from "@/utils";
import { i18n, useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";

function useVatReportColumnMap() {
  const { t } = useTranslation();
  const country = useUserCountry();
  return useCallback(
    (type) => [
      { column: "date", accessor: (value) => value?.date, type: "date" },
      {
        column: "invoiceNo",
        accessor: (value) => value.manual_number || value.number,
      },
      {
        column: "partyName",
        accessor: (value) =>
          value?.party_name || t(TRANSACTION_PARTY_NAME_MAP[type]),
      },
      ...(country.enablePan
        ? [
            {
              column: country.reportPanNumberTerm,
              accessor: (value) => value?.pan_number,
            },
          ]
        : []),
      {
        column: "taxableAmt",
        accessor: (value) => value?.after_discount_amount,
        type: "amount",
      },
      {
        column: "taxAmt",
        accessor: (value) => value?.tax_amount,
        type: "amount",
      },
      {
        column: "totalAmt",
        accessor: (value) => value?.total,
        type: "amount",
      },
    ],
    [t, country],
  );
}

export const VAT_REPORT_TYPE_TITLE = {
  sale: "sales",
  purchase: "purchase",
};

const VATSalesReportSection = ({ type = "sale" }) => {
  const { t } = useTranslation();
  const country = useUserCountry();
  const [search, setSearch] = useState("");
  const vatReportColumnMap = useVatReportColumnMap();
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    type,
    page_size: 10,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsVATSale(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData },
    );

  const { data: overview } = useReportsVATSaleOverview({ ...filterObj });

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
          title={`${t("tax")} ${t(VAT_REPORT_TYPE_TITLE[type])} ${type === "purchase" ? `/${t("expense")} ` : ""}  ${t("report")}`}
          filterObj={filterObj}
          disabled={isLoading || salesCount < 1}
          pdfProps={{
            totalEntries: salesCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            totalAmount: overview?.total_amount,
            vatAmount: overview?.vat_amount,
            taxableAmount: overview?.taxable_amount,
            type,
          }}
          columnMap={vatReportColumnMap(type)}
          fetchFn={getReportsVATSale}
          querykeyFn={cashRelatedReportKeys.vatSaleInfiniteList}
          pdfComponent={VATSalesPdf}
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
            description="totalAmount"
            amount={overview?.total_amount ?? 0}
          />
          <ReportCard
            description="taxableAmount"
            amount={overview?.taxable_amount ?? 0}
          />
          <ReportCard
            description="taxAmount"
            amount={overview?.vat_amount ?? 0}
          />
        </ReportCardWrapper>
        {!isLoading && salesCount < 1 ? (
          <NotFoundSection
            title={t("noTaxDataFoundFill", {
              text: t(VAT_REPORT_TYPE_TITLE[type]),
            })}
          />
        ) : (
          <Table
            ref={tableContainerRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>{t("date")}</TableHead>
                <TableHead>{t("invoiceNo")}.</TableHead>
                <TableHead>{t("partyName")}</TableHead>
                {country.enablePan && (
                  <TableHead>{t(country.reportPanNumberTerm)}.</TableHead>
                )}
                <TableHead>{t("taxableAmt")}</TableHead>
                <TableHead>{t("taxAmt")}</TableHead>
                <TableHead>{t("totalAmt")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={7} />
              ) : (
                salesData?.map((transaction) => (
                  <TransactionRow
                    key={transaction.idx}
                    country={country}
                    transaction={{ ...transaction, type }}
                  />
                ))
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={7} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

const TransactionRow = ({ country, transaction }) => {
  const { t } = useTranslation();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <TransactionRowWrapper transaction={transaction}>
      <TableCell>
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell className="max-w-44">
        {transaction.manual_number || transaction.number || TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction.party_name ||
          t(TRANSACTION_PARTY_NAME_MAP[transaction?.type])}
        {transaction?.category_title && ` (${transaction.category_title})`}
      </TableCell>
      {country.enablePan && (
        <TableCell>
          {transaction?.pan_number ? (
            <TextHoverCard text={transaction.pan_number} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
      )}
      <TableCell>
        {transaction?.after_discount_amount
          ? currencyPositionFormatter(transaction.after_discount_amount ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.tax_amount
          ? currencyPositionFormatter(transaction?.tax_amount ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.total
          ? currencyPositionFormatter(transaction.total ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
    </TransactionRowWrapper>
  );
};

export { VATSalesReportSection };
