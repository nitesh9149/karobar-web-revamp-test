import { QuotationsPageAction } from "@/components/sales/quotations/actions";
import { Filter } from "@/components/sales/quotations/filter";
import { QuotationTable } from "@/components/sales/quotations/quotation-table";
import { Page, PageHeader } from "@/components/ui/page";
import { InvoiceListLayoutWrapper } from "@/layouts/invoice-list";
import { useTransactions } from "@/query-mutations/transactions";
import { formatBackendDate } from "@/utils";
import { useDebounce } from "@uidotdev/usehooks";
import { useState } from "react";

export default function QuotationListPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("-created_on");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  const { data, isLoading, hasNextPage, fetchNextPage } = useTransactions({
    type: "estimate",
    page_size: 15,
    search: debouncedSearchValue,
    start_date: formatBackendDate(selectedDate?.from),
    end_date: formatBackendDate(selectedDate?.to),
    ordering: sortBy,
  });
  const quotationList = data?.pages.flatMap((page) => page.results);
  const quotationCount = data?.pages?.[0]?.count ?? 0;
  return (
    <Page>
      <PageHeader
        title={`Quotation ${
          quotationCount > 0 ? "(" + quotationCount + ")" : ""
        }`}
      >
        <QuotationsPageAction />
      </PageHeader>
      <Filter
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />
      <QuotationTable
        quotationList={quotationList}
        isLoading={isLoading}
        hasNextPage={hasNextPage}
        fetchNextPage={fetchNextPage}
      />
    </Page>
  );
}

InvoiceListLayoutWrapper(QuotationListPage, "estimate");
