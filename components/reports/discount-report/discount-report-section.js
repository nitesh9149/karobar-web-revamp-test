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
  useReportsDiscount,
  useReportsDiscountOverview,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { getReportsDiscount } from "@/features/reports/services";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { format } from "date-fns";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { DiscountPdf } from "./discount-pdf";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const DISCOUNT_REPORT_COLUMN_MAP = [
  { column: "Party Name", accessor: (value) => value?.name },
  {
    column: "Total Sales Amount",
    accessor: (value) => value?.sale_discount,
    type: "amount",
  },
  {
    column: "Total Purchase Amount",
    accessor: (value) => value?.purchase_discount,
    type: "amount",
  },
];

const DiscountReportSection = ({ type }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    start_date: selectedDate?.from
      ? format(selectedDate.from, "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to ? format(selectedDate.to, "yyyy-MM-dd") : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsDiscount(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData },
    );

  const { data: overview } = useReportsDiscountOverview({ ...filterObj });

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
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          count={salesCount}
          title={t("discountReport")}
          filterObj={filterObj}
          disabled={isLoading || salesCount < 1}
          pdfProps={{
            totalEntries: salesCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            totalSalesDiscount: overview?.total_sales_discount,
            totalPurchaseDiscount: overview?.total_purchase_discount,
          }}
          columnMap={DISCOUNT_REPORT_COLUMN_MAP}
          fetchFn={getReportsDiscount}
          querykeyFn={cashRelatedReportKeys.discountInfiniteList}
          pdfComponent={DiscountPdf}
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
            description={t("totalSalesDiscount")}
            amount={overview?.total_sales_discount ?? 0}
          />
          <ReportCard
            description={t("totalPurchaseDiscount")}
            amount={overview?.total_purchase_discount ?? 0}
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
                <TableHead>{t("partyName")}</TableHead>
                <TableHead>{t("totalSalesDiscount")}</TableHead>
                <TableHead>{t("totalPurchaseDiscount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                salesData?.map(
                  ({
                    idx,
                    name,
                    sale_discount,
                    purchase_discount,
                    party_type = null,
                  }) => (
                    <DiscountReportTableRow
                      key={idx}
                      idx={idx}
                      name={name}
                      saleDiscount={sale_discount}
                      purchaseDiscount={purchase_discount}
                      partyType={party_type}
                    />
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

function DiscountReportTableRow({
  idx,
  name,
  saleDiscount,
  purchaseDiscount,
  partyType,
}) {
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const router = useRouter();
  const isPermissionViewParty = useStaffPermissionCheck(`view_${partyType}`);

  return (
    <TableRow
      className="cursor-pointer"
      onClick={() =>
        idx && isPermissionViewParty ? router.push(`/parties/${idx}`) : null
      }
    >
      <TableCell>{name ? name : TABLE_FALLBACK_TEXT}</TableCell>
      <TableCell>
        {saleDiscount
          ? currencyPositionFormatter(saleDiscount ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {purchaseDiscount
          ? currencyPositionFormatter(purchaseDiscount ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
    </TableRow>
  );
}

export { DiscountReportSection };
