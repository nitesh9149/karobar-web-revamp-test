import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { ReportCard, ReportCardWrapper } from "../report-card";
import { NotFoundSection } from "../not-found-section";
import { useDebounce } from "@/hooks/use-debounce";
import {
  inventoryKeys,
  useAllInventoryCategories,
  useInfiniteInventoryList,
  useInventoryTransactionsOverview,
} from "@/query-mutations/inventory";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import { StockSummaryPdf } from "./stock-summary-pdf";
import { TextHoverCard } from "@/components/hover-cards";
import {
  stockReportsKeys,
  useReportsStockSummary,
  useReportsStockSummaryOverview,
} from "@/features/reports/queries-mutations";
import { getReportsStockSummary } from "@/features/reports/services";
import { keepPreviousData } from "@tanstack/react-query";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useTranslation } from "next-i18next";

const STOCK_SUMMARY_COLUMN_MAP = [
  { column: "Item Name", accessor: (value) => value?.name },
  {
    column: "Stock Quantity",
    accessor: (value) => value?.net_quantity,
  },
  { column: "Stock Value", accessor: (value) => value?.stock_value },
];

const StockSummaryReportSection = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const debouncedSearch = useDebounce(search);
  const { data: categories } = useAllInventoryCategories();

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    category: category === "all" ? null : category,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsStockSummary(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData },
    );

  const { data: overview } = useReportsStockSummaryOverview({ ...filterObj });

  const stockCount = data?.pages?.[0]?.count ?? 0;
  const stockData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: stockData?.length,
      totalDbRowCount: stockCount,
    });

  const quantityFormatter = useQuantityFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          count={stockCount}
          title={t("stockSummary")}
          filterObj={filterObj}
          disabled={isLoading || stockCount < 1}
          pdfProps={{
            totalEntries: stockCount,
            category:
              categories?.find((cat) => cat.idx === category)?.name ||
              t("allCategory"),
          }}
          columnMap={STOCK_SUMMARY_COLUMN_MAP}
          fetchFn={getReportsStockSummary}
          querykeyFn={stockReportsKeys.stockSummaryInfiniteList}
          pdfComponent={StockSummaryPdf}
        />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onValueChange={(value) => setSearch(value)}
              size="slim"
              placeholder={`${t("search")}...`}
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger intent="outline" className="max-w-[150px]">
              <SelectValue placeholder={t("allCategories")} />
            </SelectTrigger>
            <SelectContent className="max-w-[200px]">
              <SelectItemWithItemText value="all">
                {t("allCategories")}
              </SelectItemWithItemText>
              {categories?.map(({ idx, name }) => (
                <SelectItemWithItemText key={idx} value={idx}>
                  {name}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
        </div>
        <ReportCardWrapper count={stockCount}>
          <ReportCard
            amount={overview?.total}
            description={t("totalStockValue")}
          />
        </ReportCardWrapper>
        {!isLoading && stockCount < 1 ? (
          <NotFoundSection type="items" title={t("noItemsFound")} />
        ) : (
          <Table
            ref={tableContainerRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>{t("itemName")}</TableHead>
                <TableHead>{t("stockQuantity")}</TableHead>
                <TableHead>{t("stockValue")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                stockData?.map(
                  ({
                    idx,
                    name,
                    net_quantity,
                    stock_value,
                    primary_unit_title,
                  }) => (
                    <TableRow key={idx}>
                      <TableCell>
                        {name ? (
                          <TextHoverCard text={name} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {quantityFormatter(net_quantity ?? 0)}{" "}
                        {primary_unit_title}
                      </TableCell>
                      <TableCell>
                        {stock_value
                          ? currencyFormatter(stock_value)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                    </TableRow>
                  ),
                )
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={3} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export { StockSummaryReportSection };
