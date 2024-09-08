import { SearchInput } from "@/components/ui/input";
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
import { format } from "date-fns";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { VATSalesPdf } from "./vat-sales-pdf";
import { ReportCard, ReportCardWrapper } from "../report-card";
import {
  TRANSACTION_PARTY_NAME_MAP,
  TRANSACTIONS_URL_MAP,
} from "../all-transactions-report/all-transactions-report-section";
import { useRouter } from "next/router";

const VAT_REPORT_COLUMN_MAP = (type) => [
  { column: "Invoice No.", accessor: (value) => value?.number },
  {
    column: "Party Name",
    accessor: (value) =>
      value?.party_name
        ? value.party_name
        : TRANSACTION_PARTY_NAME_MAP[type] || "",
  },
  {
    column: "Taxable Amount",
    accessor: (value) => value?.tax_amount,
    type: "amount",
  },
  {
    column: "VAT Amount",
    accessor: (value) => value?.after_discount_amount,
    type: "amount",
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
    type: "amount",
  },
];

export const VAT_REPORT_TYPE_TITLE = {
  sale: "Sales",
  purchase: "Purchase",
};

const VATSalesReportSection = ({ type = "sale" }) => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    type,
    page_size: 10,
    start_date: selectedDate?.from
      ? format(selectedDate.from, "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to ? format(selectedDate.to, "yyyy-MM-dd") : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsVATSale(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData }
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

  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title={`VAT ${VAT_REPORT_TYPE_TITLE[type]} Report`}
          filterObj={filterObj}
          disabled={isLoading || salesCount < 1}
          pdfProps={{
            totalEntries: salesCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            totalAmount: overview?.total_amount,
            vatAmount: overview?.vatAmount,
            taxableAmount: overview?.taxable_amount,
            type,
          }}
          columnMap={VAT_REPORT_COLUMN_MAP(type)}
          fetchFn={getReportsVATSale}
          querykeyFn={cashRelatedReportKeys.vatSaleInfiniteList}
          pdfComponent={VATSalesPdf}
        />
        <div className="flex items-start justify-start flex-wrap gap-3">
          <div className="w-full sm:max-w-80">
            <SearchInput
              value={search}
              onValueChange={(value) => setSearch(value)}
              size="slim"
              placeholder={`Search...`}
            />
          </div>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        <ReportCardWrapper count={salesCount}>
          <ReportCard
            amount={overview?.total_amount ?? 0}
            description="Total Amount"
          />
          <ReportCard
            amount={overview?.taxable_amount ?? 0}
            description="Taxable Amount"
          />
          <ReportCard
            amount={overview?.vat_amount ?? 0}
            description="VAT Amount"
          />
        </ReportCardWrapper>
        {!isLoading && salesCount < 1 ? (
          <NotFoundSection
            title={`No VAT ${VAT_REPORT_TYPE_TITLE[type]} Data Found!`}
          />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[400px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Invoice No.</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Taxable Amount</TableHead>
                <TableHead>VAT Amount</TableHead>
                <TableHead>Total Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={5} />
              ) : (
                salesData?.map(
                  ({
                    idx,
                    number,
                    party_name,
                    tax_amount,
                    after_discount_amount,
                    total_amount,
                  }) => (
                    <TableRow
                      key={idx}
                      className="cursor-pointer"
                      onClick={() =>
                        router.push(`/${TRANSACTIONS_URL_MAP[type]}/${idx}`)
                      }
                    >
                      <TableCell>
                        {number ? (
                          <TextHoverCard text={number} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {party_name
                          ? party_name
                          : TRANSACTION_PARTY_NAME_MAP[type] ||
                            TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {tax_amount
                          ? currencyPositionFormatter(tax_amount ?? 0)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {after_discount_amount
                          ? currencyPositionFormatter(
                              after_discount_amount ?? 0
                            )
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {total_amount
                          ? currencyPositionFormatter(total_amount ?? 0)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                    </TableRow>
                  )
                )
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={5} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

export { VATSalesReportSection };
