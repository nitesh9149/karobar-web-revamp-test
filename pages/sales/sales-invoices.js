import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { SalesInvoicesPageAction } from "@/components/sales/sales-invoices/actions";
import { Filter } from "@/components/sales/sales-invoices/filter";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { InvoiceListLayoutWrapper } from "@/layouts/invoice-list";
import { useTransactions } from "@/query-mutations/transactions";
import { formatBackendDate } from "@/utils";
import { useDebounce } from "@uidotdev/usehooks";
import React, { useState } from "react";

export default function SalesListPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("-created_on");
  const [status, setStatus] = useState("all");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  const { data, isLoading, hasNextPage, fetchNextPage } =
    useTransactions({
      type: "sale",
      page_size: 20,
      search: debouncedSearchValue,
      start_date: formatBackendDate(selectedDate?.from),
      end_date: formatBackendDate(selectedDate?.to),
      ordering: sortBy,
      invoice_status: status === "all" ? "" : status,
    });
  const salesList = data?.pages.flatMap((page) => page.results);
  const salesCount = data?.pages?.[0]?.count ?? 0;
  return (
    <Page>
      <PageHeader
        title={`Sales Invoices ${salesCount > 0 ? "(" + salesCount + ")" : ""}`}
      >
        <SalesInvoicesPageAction />
      </PageHeader>
      <Filter
        searchTer={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        sortBy={sortBy}
        setSortBy={setSortBy}
        status={status}
        setStatus={setStatus}
      />
      <SalesTable salesList={salesList} isLoading={isLoading} />
    </Page>
  );
}

InvoiceListLayoutWrapper(SalesListPage, "sale");
