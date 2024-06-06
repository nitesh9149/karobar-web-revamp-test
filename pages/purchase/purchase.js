import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { PurchasePageAction } from "@/components/purchase/purchase/actions";
import { Filter } from "@/components/purchase/purchase/filter";
import { PurchaseTable } from "@/components/purchase/purchase/purchase-table";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTransactions } from "@/query-mutations/transactions";
import { formatBackendDate } from "@/utils";
import { useDebounce } from "@uidotdev/usehooks";
import { useState } from "react";

export default function PurchaseListPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("-created_on");
  const [status, setStatus] = useState("all");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  
  const { data, isLoading, hasNextPage, fetchNextPage } = useTransactions({
    type: "purchase",
    page_size: 12,
    search: debouncedSearchValue,
    start_date: formatBackendDate(selectedDate?.from),
    end_date: formatBackendDate(selectedDate?.to),
    ordering: sortBy,
    invoice_status: status === "all" ? "" : status,
  });

  const purchaseList = data?.pages.flatMap((page) => page.results);

  const purchaseCount = data?.pages?.[0]?.count ?? 0;

  const isInitialFetch =
    !isLoading &&
    !purchaseList.length &&
    !debouncedSearchValue &&
    sortBy === "-created_on" &&
    status === "all" &&
    !selectedDate.from &&
    !selectedDate.to;

  return (
    <>
      {!isInitialFetch ? (
        <Page>
          <PageHeader
            title={`Purchase Bills ${
              purchaseCount > 0 ? "(" + purchaseCount + ")" : ""
            }`}
          >
            <PurchasePageAction />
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
          <PurchaseTable
            purchaseList={purchaseList}
            isLoading={isLoading}
            fetchNextPage={fetchNextPage}
            hasNextPage={hasNextPage}
          />
        </Page>
      ) : (
        <EmptyTransactionState
          title="Create Your First Purchase Bill"
          description="Click on the create purchase bill button and start managing your purchases."
          linkTitle="Create Purchase Bill"
        />
      )}
    </>
  );
}

DashboardLayoutWrapper(PurchaseListPage);
