import { useDateRangeFilter } from "@/components/date-range-filter";
import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import {
  Filter,
  sortByOptions,
  statusOptions,
} from "@/components/sales/sales-return/filter";
import { SalesReturnPageAction } from "@/components/sales/sales-return/sales-return-page-actions";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import { useState } from "react";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

export default function SalesReturnPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [status, setStatus] = useState(statusOptions[0].value);
  const debouncedSearchValue = useDebounce(searchTerm);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const { data, isLoading, hasNextPage, fetchNextPage } =
    useInfiniteTransactions({
      page_size: 15,
      ordering: sortBy,
      type: "sale-return",
      search: debouncedSearchValue,
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
      invoice_status: status === statusOptions[0].value ? "" : status,
    });

  const salesReturnList = data?.pages.flatMap((page) => page.results);
  const salesReturnCount = data?.pages?.[0]?.count ?? 0;

  const isInitialFetch =
    !isLoading &&
    !salesReturnList.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    status === statusOptions[0].value &&
    !selectedDate.from &&
    !selectedDate.to;

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  return (
    <>
      <NextSeo title="salesReturn" />
      {!isInitialFetch ? (
        <Page>
          <ResponsivePageHeader
            title={`${t("salesReturn ")} ${
              salesReturnCount > 0 ? "(" + salesReturnCount + ")" : ""
            }`}
          >
            {!isCurrentBusinessArchived() && <SalesReturnPageAction />}
          </ResponsivePageHeader>
          <div className="space-y-4">
            <Filter
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              sortBy={sortBy}
              setSortBy={setSortBy}
              status={status}
              setStatus={setStatus}
            />
            <SalesTable
              type="sale-return"
              salesList={salesReturnList}
              isLoading={isLoading}
              fetchNextPage={fetchNextPage}
              hasNextPage={hasNextPage}
            />
          </div>
        </Page>
      ) : (
        <EmptyTransactionState
          type={TRANSACTION_TYPE.saleReturn}
          title="createFirstSalesReturn"
          description="clickToCreateSalesReturn"
          linkTitle="createSalesReturn"
          link={isPermissionCreateSale ? "/sales-return/create" : ""}
        />
      )}
    </>
  );
}

DashboardLayoutWrapper(SalesReturnPage);
