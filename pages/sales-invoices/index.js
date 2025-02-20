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
import { formatBackendDate } from "@/utils";
import React, { useState } from "react";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { NextSeo } from "next-seo";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { TRANSACTION_TYPE } from "@/data/constants";
import { useTranslation } from "next-i18next";

export default function SalesListPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [status, setStatus] = useState(statusOptions[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });

  const debouncedSearchValue = useDebounce(searchTerm);

  const { data, isLoading, hasNextPage, fetchNextPage } =
    useInfiniteTransactions({
      type: "sale",
      page_size: 15,
      search: debouncedSearchValue,
      start_date: formatBackendDate(selectedDate?.from),
      end_date: formatBackendDate(selectedDate?.to),
      ordering: sortBy,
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
      <NextSeo title="Sales Invoices" />
      {!isInitialFetch ? (
        <Page>
          <ResponsivePageHeader
            title={`${t("salesInvoices")} ${
              salesCount > 0 ? "(" + salesCount + ")" : ""
            }`}
          >
            <SalesInvoicesPageAction />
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
          title={t("createFirstSalesInvoice")}
          description={t("clickToCreateSalesInvoice")}
          linkTitle={t("createSalesInvoice")}
          link={isPermissionCreateSale ? "/sales-invoices/create" : ""}
        />
      )}
    </>
  );
}

DashboardLayoutWrapper(SalesListPage);
