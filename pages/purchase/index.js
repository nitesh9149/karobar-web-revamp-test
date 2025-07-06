import { EmptyTransactionState } from "@/components/empty-transaction-state";
import {
  Filter,
  sortByOptions,
  statusOptions,
} from "@/components/purchase/purchase/filter";
import { PurchasePageAction } from "@/components/purchase/purchase/purchase-page-actions";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import { NextSeo } from "next-seo";
import { useState } from "react";

export default function PurchaseListPage() {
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
      type: "purchase",
      page_size: 12,
      search: debouncedSearchValue,
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
      ordering: sortBy,
      invoice_status: status === statusOptions[0].value ? "" : status,
    });

  const purchaseList = data?.pages.flatMap((page) => page.results);
  const purchaseCount = data?.pages?.[0]?.count ?? 0;

  const isInitialFetch =
    !isLoading &&
    !purchaseList.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    status === statusOptions[0].value &&
    !selectedDate.from &&
    !selectedDate.to;

  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");

  return (
    <>
      <NextSeo title="Purchase Bills" />
      {!isInitialFetch ? (
        <Page>
          <ResponsivePageHeader
            title={`Purchase Bills ${
              purchaseCount > 0 ? "(" + purchaseCount + ")" : ""
            }`}
          >
            {!isCurrentBusinessArchived() && <PurchasePageAction />}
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
              type="purchase"
              salesList={purchaseList}
              isLoading={isLoading}
              fetchNextPage={fetchNextPage}
              hasNextPage={hasNextPage}
            />
          </div>
        </Page>
      ) : (
        <EmptyTransactionState
          type={TRANSACTION_TYPE.purchase}
          title="Create Your First Purchase Bill"
          description="Click on the create purchase bill button and start managing your purchases."
          linkTitle="Create Purchase Bill"
          link={isPermissionCreatePurchase ? "/purchase/create" : ""}
        />
      )}
    </>
  );
}

DashboardLayoutWrapper(PurchaseListPage, "view_purchase");
