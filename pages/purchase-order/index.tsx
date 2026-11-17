import { useDateRangeFilter } from "@/components/date-range-filter";
import { EmptyTransactionState } from "@/components/empty-transaction-state";
import {
  Filter,
  sortByOptions,
  statusOptions,
} from "@/components/sales/purchase-order/filter";
import PurchaseOrderPageActions from "@/components/sales/purchase-order/purchase-order-page-actions";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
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

export default function PurchaseOrderPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [status, setStatus] = useState(statusOptions[0].value);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const debouncedSearchValue = useDebounce(searchTerm);
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");

  const { data, isLoading, hasNextPage, fetchNextPage } =
    useInfiniteTransactions({
      type: TRANSACTION_TYPE.purchaseOrder,
      page_size: 15,
      ordering: sortBy,
      search: debouncedSearchValue,
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
      invoice_status: status === statusOptions[0].value ? "" : status,
    });

  const purchaseOrders = data?.pages.flatMap((page) => page.results);
  const purchaseOrderCount = data?.pages?.[0]?.count ?? 0;

  // Only show the onboarding empty state when the business has no purchase
  // orders at all — an empty filtered result keeps the table and its own
  // empty view.
  const isInitialFetch =
    !isLoading &&
    !purchaseOrders?.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    status === statusOptions[0].value &&
    !selectedDate.from &&
    !selectedDate.to;

  if (isInitialFetch) {
    return (
      <>
        <NextSeo title="purchaseOrder" />
        <EmptyTransactionState
          type={TRANSACTION_TYPE.purchaseOrder}
          title="createFirstPurchaseOrder"
          description="clickToCreatePurchaseOrder"
          linkTitle="createNewPurchaseOrder"
          link={isPermissionCreatePurchase ? "/purchase-order/create" : ""}
        />
      </>
    );
  }

  return (
    <>
      <NextSeo title="purchaseOrder" />
      <Page>
        <ResponsivePageHeader
          title={`${t("purchaseOrder")} ${
            purchaseOrderCount > 0 ? "(" + purchaseOrderCount + ")" : ""
          }`}
        >
          {!isCurrentBusinessArchived() && <PurchaseOrderPageActions />}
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
            type={TRANSACTION_TYPE.purchaseOrder}
            salesList={purchaseOrders}
            isLoading={isLoading}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
          />
        </div>
      </Page>
    </>
  );
}

DashboardLayoutWrapper(PurchaseOrderPage);
