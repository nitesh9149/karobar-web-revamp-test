import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { PurchaseReturnPageAction } from "@/components/purchase/purchase-return/actions";
import { Filter } from "@/components/purchase/purchase-return/filter";
import { PurchaseReturnTable } from "@/components/purchase/purchase-return/purchase-return-table";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTransactions } from "@/query-mutations/transactions";
import { formatBackendDate } from "@/utils";
import { useDebounce } from "@uidotdev/usehooks";
import { useState } from "react";

export default function PurchaseReturnListPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("-created_on");
  const [status, setStatus] = useState("all");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  const { data, isLoading, hasNextPage, fetchNextPage } = useTransactions({
    type: "purchase-return",
    page_size: 12,
    search: debouncedSearchValue,
    start_date: formatBackendDate(selectedDate?.from),
    end_date: formatBackendDate(selectedDate?.to),
    ordering: sortBy,
    invoice_status: status === "all" ? "" : status,
  });
  const purchaseReturnList = data?.pages.flatMap((page) => page.results);

  const purchaseReturnCount = data?.pages?.[0]?.count ?? 0;

  const isInitialFetch =
    !isLoading &&
    !purchaseReturnList.length &&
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
            title={`Purchase Return ${
              purchaseReturnCount > 0 ? "(" + purchaseReturnCount + ")" : ""
            }`}
          >
            <PurchaseReturnPageAction />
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
          <PurchaseReturnTable
            purchaseReturnList={purchaseReturnList}
            isLoading={isLoading}
            fetchNextPage={fetchNextPage}
            hasNextPage={hasNextPage}
          />
        </Page>
      ) : (
        <EmptyTransactionState
          title="Create Your First Purchase Return"
          description="Click on the create purchase return button and start managing your purchase returns."
          linkTitle="Create Purchase Return"
        />
      )}
    </>
  );
}

DashboardLayoutWrapper(PurchaseReturnListPage);
