import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { Filter, sortByOptions } from "@/components/sales/quotations/filter";
import { QuotationsPageAction } from "@/components/sales/quotations/quotation-page-actions";
import { QuotationTable } from "@/components/sales/quotations/quotation-table";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { formatBackendDate } from "@/utils";
import { useState } from "react";

export default function QuotationListPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  const { data, isLoading, hasNextPage, fetchNextPage } =
    useInfiniteTransactions({
      type: "estimate",
      page_size: 15,
      search: debouncedSearchValue,
      start_date: formatBackendDate(selectedDate?.from),
      end_date: formatBackendDate(selectedDate?.to),
      ordering: sortBy,
    });
  const quotationList = data?.pages.flatMap((page) => page.results);
  const quotationCount = data?.pages?.[0]?.count ?? 0;

  const isInitialFetch =
    !isLoading &&
    !quotationList.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    !selectedDate.from &&
    !selectedDate.to;

  return (
    <>
      {!isInitialFetch ? (
        <Page>
          <ResponsivePageHeader
            title={`Quotation ${
              quotationCount > 0 ? "(" + quotationCount + ")" : ""
            }`}
          >
            <QuotationsPageAction />
          </ResponsivePageHeader>
          <div className="space-y-4">
            <Filter
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              sortBy={sortBy}
              setSortBy={setSortBy}
            />
            {/* <QuotationTable
              quotationList={quotationList}
              isLoading={isLoading}
              hasNextPage={hasNextPage}
              fetchNextPage={fetchNextPage}
            /> */}
            <SalesTable
              type="estimate"
              salesList={quotationList}
              isLoading={isLoading}
              hasNextPage={hasNextPage}
              fetchNextPage={fetchNextPage}
            />
          </div>
        </Page>
      ) : (
        <EmptyTransactionState
          title="Create Your First Quotation"
          description="Click on the create new quotation button and start managing your quotations."
          linkTitle="Create New Quotation"
          link="/quotations/create-quotation"
        />
      )}
    </>
  );
}

DashboardLayoutWrapper(QuotationListPage);
