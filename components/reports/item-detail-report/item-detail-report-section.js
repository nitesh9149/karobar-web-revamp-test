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
import { NotFoundSection } from "../not-found-section";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import {
  stockReportsKeys,
  useReportsStockDetail,
} from "@/features/reports/queries-mutations";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { format } from "date-fns";
import { ReportsItemCombobox } from "../item-detail-report/reports-item-combobox";
import { DateTooltip } from "@/components/date-tooltip";
import { ItemDetailPdf } from "./item-detail-pdf";
import { TRANSACTION_PARTY_NAME_MAP } from "../all-transactions-report/all-transactions-report-section";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { NextSeo } from "next-seo";
import { getReportsStockDetail } from "@/features/reports/services";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const STOCK_QUANTITY_COLUMN_MAP = (itemType) => [
  {
    type: "date",
    column: "date",
    accessor: (value) => value?.date,
  },
  {
    column: "transactionType",
    accessor: (value) => `${value?.type_title || ""}`,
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
  {
    column: "partyName",
    accessor: (value) =>
      value?.party_name
        ? value.party_name
        : TRANSACTION_PARTY_NAME_MAP[value?.type],
  },
  {
    column: "quantity",
    accessor: (value) =>
      `${getItemQuantitySign(value?.quantity, value?.type)} ${Number(
        value?.quantity ?? 0,
      )} ${value?.unit_title || ""}`,
  },
  {
    column: "closingQuantity",
    accessor: (value) =>
      itemType != "service" ? (value?.net_quantity ?? 0) : null,
    type: itemType != "service" && "quantity",
  },
  { column: "unit", accessor: (value) => value?.primary_unit_title },
];

const StockDetailReportSection = ({ type }) => {
  const { t } = useTranslation();
  const [item, setItem] = useState("");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const filterObj = {
    page_size: 10,
    item: item?.idx || null,
    ordering: "date",
    start_date: selectedDate?.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsStockDetail(
      {
        ...filterObj,
      },
      { enabled: !!item?.idx },
    );

  const stockCount = data?.pages?.[0]?.count ?? 0;
  const stockData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: stockData?.length,
      totalDbRowCount: stockCount,
    });

  return (
    <>
      <NextSeo
        title={t(item?.name ? "itemDetailReportFill" : "itemDetailReport", {
          itemName: item?.name,
        })}
      />
      <div className="h-full pb-6">
        <div className="space-y-4">
          <ReportSectionHeaders
            count={stockCount}
            title={t("itemDetailReport")}
            fileName={`${item?.name}_Detail`}
            filterObj={filterObj}
            disabled={isLoading || stockCount < 1}
            pdfProps={{
              itemName: item?.name,
              itemType: item?.item_type,
              totalEntries: stockCount,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
            }}
            columnMap={STOCK_QUANTITY_COLUMN_MAP(item?.item_type)}
            fetchFn={getReportsStockDetail}
            querykeyFn={stockReportsKeys.stockDetailInfiniteList}
            pdfComponent={ItemDetailPdf}
          />
          <div className="flex items-start justify-start flex-wrap gap-3">
            <ReportsItemCombobox
              autoFocus
              value={item}
              onChange={(newItem) => {
                setItem(newItem);
                if (newItem) {
                  mixpanel.trackViewReportFilters({ itemIdx: newItem.idx });
                }
              }}
            />

            <DateRangeFilter
              selected={selectedDate}
              onSelect={(range) => {
                setSelectedDate(range);
                mixpanel.trackViewReportFilters({ type, dateRange: range });
              }}
            />
          </div>
          {!item?.idx ? (
            <NotFoundSection title={t("selectItemToViewReport")} type="items" />
          ) : !isLoading && stockCount < 1 ? (
            <NotFoundSection title={t("noTransactionsFound")} />
          ) : (
            <Table
              ref={tableContainerRef}
              onTableContainerScroll={fetchMoreOnBottomReached}
            >
              <TableHeader>
                <TableRow>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("transactionType")}</TableHead>
                  <TableHead>{t("partyName")}</TableHead>
                  <TableHead>{t("quantity")}</TableHead>
                  <TableHead>{t("closingQuantity")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton col={5} />
                ) : (
                  stockData?.map((transaction) => (
                    <TransactionRow
                      key={transaction.idx}
                      transaction={{
                        ...transaction,
                        idx: transaction?.transaction,
                        itemType: item?.item_type,
                      }}
                    />
                  ))
                )}
                {isFetchingNextPage && <TableSkeleton row={10} col={5} />}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </>
  );
};

const TransactionRow = ({ transaction }) => {
  const quantityFormatter = useQuantityFormatter();
  return (
    <TransactionRowWrapper transaction={transaction}>
      <TableCell>
        {transaction?.date ? <DateTooltip date={transaction.date} /> : null}
      </TableCell>
      <TableCell className="max-w-44">
        {transaction?.type_title
          ? `${transaction.type_title} ${
              transaction?.manual_number
                ? `#${transaction.manual_number}`
                : transaction?.number
                  ? `#${transaction.number}`
                  : ""
            }`
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell className="max-w-48">
        {transaction?.party_name
          ? transaction.party_name
          : TRANSACTION_PARTY_NAME_MAP[transaction.type] || TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {getItemQuantitySign(transaction?.net_quantity, transaction?.type)}{" "}
        {quantityFormatter(transaction?.quantity ?? 0)}{" "}
        {transaction?.unit_title || ""}
      </TableCell>
      {transaction?.itemType === "service" ? (
        <TableCell>{TABLE_FALLBACK_TEXT}</TableCell>
      ) : (
        <TableCell>
          {quantityFormatter(transaction?.net_quantity ?? 0)}{" "}
          {transaction?.primary_unit_title}
        </TableCell>
      )}
    </TransactionRowWrapper>
  );
};

function getItemQuantitySign(quantity, type) {
  if (type === "opening-stock" || type === "opening-stock-bd") {
    if (quantity > 0) {
      return "+";
    }
  } else if (
    type === "sale" ||
    type === "purchase-return" ||
    type === "reduce"
  ) {
    return "-";
  } else if (type === "purchase" || type === "sale-return" || type === "add") {
    return "+";
  } else {
    return null;
  }
}
export { StockDetailReportSection, getItemQuantitySign };
