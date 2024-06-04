import { SalesReturnPageAction } from "@/components/sales/sales-return/actions";
import { Filter } from "@/components/sales/sales-return/filter";
import { SalesReturnTable } from "@/components/sales/sales-return/sales-return-table";
import { Page, PageHeader } from "@/components/ui/page";
import { InvoiceListLayoutWrapper } from "@/layouts/invoice-list";
import { useTransactions } from "@/query-mutations/transactions";
import { formatBackendDate } from "@/utils";
import { useDebounce } from "@uidotdev/usehooks";
import { useState } from "react";

export default function SalesReturnPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("-created_on");
  const [status, setStatus] = useState("all");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  const { data, isLoading, hasNextPage, fetchNextPage } = useTransactions({
    type: "sale-return",
    page_size: 15,
    search: debouncedSearchValue,
    start_date: formatBackendDate(selectedDate?.from),
    end_date: formatBackendDate(selectedDate?.to),
    ordering: sortBy,
    invoice_status: status === "all" ? "" : status,
  });
  const salesReturnList = data?.pages.flatMap((page) => page.results);
  const salesReturnCount = data?.pages?.[0]?.count ?? 0;
  return (
    <Page>
      <PageHeader
        title={`Sales Return ${
          salesReturnCount > 0 ? "(" + salesReturnCount + ")" : ""
        }`}
      >
        <SalesReturnPageAction />
      </PageHeader>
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
      <SalesReturnTable
        salesReturnList={salesReturnList}
        isLoading={isLoading}
        fetchNextPage={fetchNextPage}
        hasNextPage={hasNextPage}
      />
    </Page>
  );
}

InvoiceListLayoutWrapper(SalesReturnPage, "sale-return");
