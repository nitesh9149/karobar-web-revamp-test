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
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { BodySm } from "@/components/ui/typography";

/**
 * The tax purchase/expense report shows each row's type with its number
 * ("Purchase #1") and an expense's category with its party under it; the tax
 * sales report keeps the invoice number and party name.
 */
export const isVatPurchaseReport = (type) => type === "purchase";

/**
 * The party column of a tax purchase/expense report row: an expense shows its
 * category, with its party (if any) under it; a purchase shows its party, or
 * "Cash Purchase" when it has none.
 */
export function getVatReportRowNames(transaction, t) {
  if (transaction?.type === "expense") {
    const category = transaction?.category_title || transaction?.category_name;
    // an expense with no party comes with "Cash Purchase" as its party name
    // (in English or the request's language), which is not shown
    const partyName = [
      "Cash Purchase",
      t(TRANSACTION_PARTY_NAME_MAP.purchase),
    ].includes(transaction?.party_name)
      ? ""
      : transaction?.party_name || "";
    return {
      name: category || partyName,
      partyName: category ? partyName : "",
    };
  }

  const cashName = TRANSACTION_PARTY_NAME_MAP[transaction?.type];
  return {
    name: transaction?.party_name || (cashName ? t(cashName) : ""),
    partyName: "",
  };
}

function useVatReportColumnMap() {
  const { t } = useTranslation();
  const country = useUserCountry();
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  return useCallback(
    (type) => [
      { column: "date", accessor: (value) => value?.date, type: "date" },
      ...(isVatPurchaseReport(type)
        ? [
            {
              column: "txnType",
              accessor: (value) =>
                translateTypeWithNumber({
                  type: value?.type,
                  number: value?.number,
                  manualNumber: value?.manual_number,
                }),
            },
            {
              column: "partyName",
              accessor: (value) => {
                const { name, partyName } = getVatReportRowNames(value, t);
                return partyName ? `${name} (${partyName})` : name;
              },
            },
          ]
        : [
            {
              column: "invoiceNo",
              accessor: (value) => value.manual_number || value.number,
            },
            {
              column: "partyName",
              accessor: (value) =>
                value?.party_name || t(TRANSACTION_PARTY_NAME_MAP[type]),
            },
          ]),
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
    [t, country, translateTypeWithNumber],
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
          title={`${t("tax")} ${t(VAT_REPORT_TYPE_TITLE[type])}${type === "purchase" ? `/${t("expense")} ` : ""}  ${t("report")}`}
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
                {isVatPurchaseReport(type) ? (
                  <TableHead>{t("txnType")}</TableHead>
                ) : (
                  <TableHead>{t("invoiceNo")}.</TableHead>
                )}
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
                    type={type}
                    country={country}
                    transaction={{ ...transaction }}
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

const TransactionRow = ({ type, country, transaction }) => {
  const { t } = useTranslation();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const translatedTypeWithNo = useTranslatedTypeWithNumber()({
    type: transaction?.type,
    number: transaction?.number,
    manualNumber: transaction?.manual_number,
  });
  const { name, partyName } = getVatReportRowNames(transaction, t);
  return (
    <TransactionRowWrapper transaction={transaction}>
      <TableCell>
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      {isVatPurchaseReport(type) ? (
        <>
          <TableCell className="break-words max-w-44">
            {translatedTypeWithNo || TABLE_FALLBACK_TEXT}
          </TableCell>
          <TableCell className="max-w-48">
            {name || TABLE_FALLBACK_TEXT}
            {partyName && (
              <BodySm className="mt-1 text-default-secondary">
                {partyName}
              </BodySm>
            )}
          </TableCell>
        </>
      ) : (
        <>
          <TableCell className="max-w-44">
            {transaction.manual_number ||
              transaction.number ||
              TABLE_FALLBACK_TEXT}
          </TableCell>
          <TableCell>
            {transaction.party_name ||
              t(TRANSACTION_PARTY_NAME_MAP[transaction?.type])}
            {transaction?.category_title && ` (${transaction.category_title})`}
          </TableCell>
        </>
      )}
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
