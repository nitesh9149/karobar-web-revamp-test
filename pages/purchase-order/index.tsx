import { useDateRangeFilter } from "@/components/date-range-filter";
import {
  Filter,
  sortByOptions,
  statusOptions,
} from "@/components/sales/purchase-order/filter";
import PurchaseOrderPageActions from "@/components/sales/purchase-order/purchase-order-page-actions";
import { DUMMY_PURCHASE_ORDERS } from "@/components/sales/purchase-order/dummy-purchase-orders";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { useDebounce } from "@/hooks/use-debounce";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import { isCurrentBusinessArchived } from "@/utils";
import { useState } from "react";
import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";

const PurchaseOrderPage = () => {
  const purchaseOrderCount = 0;
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [status, setStatus] = useState(statusOptions[0].value);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const debouncedSearchValue = useDebounce(searchTerm);
  const isPermissionCreatePurchase = useStaffPermissionCheck("create_purchase");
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
            type="purchase-order"
            salesList={DUMMY_PURCHASE_ORDERS}
            isLoading={false}
            hasNextPage={false}
            fetchNextPage={() => {}}
          />
        </div>
      </Page>
      {/* <EmptyTransactionState
        type={TRANSACTION_TYPE.purchaseOrder}
        title="createFirstPurchaseOrder"
        description="clickToCreatePurchaseOrder"
        linkTitle="createNewPurchaseOrder"
        link={isPermissionCreatePurchase ? "/purchase-order/create" : ""}
      /> */}
    </>
  );
};
export default PurchaseOrderPage;
DashboardLayoutWrapper(PurchaseOrderPage);
