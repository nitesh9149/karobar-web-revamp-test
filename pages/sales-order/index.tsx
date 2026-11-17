import { useDateRangeFilter } from "@/components/date-range-filter";
import { EmptyTransactionState } from "@/components/empty-transaction-state";
import {
  Filter,
  sortByOptions,
  statusOptions,
} from "@/components/sales/sales-order/filter";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import SalesOrderPageActions from "@/components/sales/sales-order/sales-order-page-actions";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import { useState } from "react";

export default function SalesOrderPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [status, setStatus] = useState(statusOptions[0].value);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const debouncedSearchValue = useDebounce(searchTerm);
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  const { data, isLoading, hasNextPage, fetchNextPage } =
    useInfiniteTransactions({
      type: TRANSACTION_TYPE.salesOrder,
      page_size: 15,
      ordering: sortBy,
      search: debouncedSearchValue,
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
      invoice_status: status === statusOptions[0].value ? "" : status,
    });

  const salesOrders = data?.pages.flatMap((page) => page.results);
  const salesOrderCount = data?.pages?.[0]?.count ?? 0;

  // Only show the onboarding empty state when the business has no sales orders
  // at all — an empty filtered result keeps the table and its own empty view.
  const isInitialFetch =
    !isLoading &&
    !salesOrders?.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    status === statusOptions[0].value &&
    !selectedDate.from &&
    !selectedDate.to;

  if (isInitialFetch) {
    return (
      <>
        <NextSeo title="salesOrder" />
        <EmptyTransactionState
          type={TRANSACTION_TYPE.salesOrder}
          title="createFirstSalesOrder"
          description="clickToCreateSalesOrder"
          linkTitle="createNewSalesOrder"
          link={isPermissionCreateSale ? "/sales-order/create" : ""}
        />
      </>
    );
  }

  return (
    <>
      <NextSeo title="salesOrder" />
      <Page>
        <ResponsivePageHeader
          title={`${t("salesOrder")} ${
            salesOrderCount > 0 ? "(" + salesOrderCount + ")" : ""
          }`}
        >
          {!isCurrentBusinessArchived() && <SalesOrderPageActions />}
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
            type={TRANSACTION_TYPE.salesOrder}
            salesList={salesOrders}
            isLoading={isLoading}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
          />
        </div>
      </Page>
    </>
  );
}

DashboardLayoutWrapper(SalesOrderPage);
