import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { SalesInvoicesPageAction } from "@/components/sales/sales-invoices/sales-page-actions";
import {
  Filter,
  sortByOptions,
  statusOptions,
} from "@/components/sales/sales-invoices/filter";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import React, { useState } from "react";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";
import { useDateRangeFilter } from "@/components/date-range-filter";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { NextSeo } from "@/lib/next-seo";

export default function SalesListPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [status, setStatus] = useState(statusOptions[0].value);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const debouncedSearchValue = useDebounce(searchTerm);

  const { data, isLoading, hasNextPage, fetchNextPage } =
    useInfiniteTransactions({
      type: "sale",
      page_size: 15,
      ordering: sortBy,
      search: debouncedSearchValue,
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
      invoice_status: status === statusOptions[0].value ? "" : status,
    });

  const salesList = data?.pages.flatMap((page) => page.results);
  const salesCount = data?.pages?.[0]?.count ?? 0;

  const isInitialFetch =
    !isLoading &&
    !salesList.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    status === statusOptions[0].value &&
    !selectedDate.from &&
    !selectedDate.to;

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");

  return (
    <>
      <NextSeo title="salesInvoices" />
      {!isInitialFetch ? (
        <Page>
          <ResponsivePageHeader
            title={`${t("salesInvoices")} ${
              salesCount > 0 ? "(" + salesCount + ")" : ""
            }`}
          >
            {!isCurrentBusinessArchived() && <SalesInvoicesPageAction />}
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
              type="sale"
              salesList={salesList}
              isLoading={isLoading}
              hasNextPage={hasNextPage}
              fetchNextPage={fetchNextPage}
            />
          </div>
        </Page>
      ) : (
        <EmptyTransactionState
          type={TRANSACTION_TYPE.sale}
          title="createFirstSalesInvoice"
          description="clickToCreateSalesInvoice"
          linkTitle="createSalesInvoice"
          link={isPermissionCreateSale ? "/sales-invoices/create" : ""}
        />
      )}
    </>
  );
}

DashboardLayoutWrapper(SalesListPage);
