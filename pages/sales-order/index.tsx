import { useDateRangeFilter } from "@/components/date-range-filter";
import { EmptyTransactionState } from "@/components/empty-transaction-state";
import {
  Filter,
  sortByOptions,
  statusOptions,
} from "@/components/sales/sales-order/filter";
import SalesOrderPageActions from "@/components/sales/sales-order/sales-order-page-actions";
import { SalesOrderTable } from "@/components/sales/sales-order/sales-order-table";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useDebounce } from "@/hooks/use-debounce";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import { isCurrentBusinessArchived } from "@/utils";
import { useState } from "react";

export default function SalesOrderPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [status, setStatus] = useState(statusOptions[0].value);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const debouncedSearchValue = useDebounce(searchTerm);
  const salesOrderCount = 0;
  const { t } = useTranslation();
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  return (
    <>
      <NextSeo title="salesOrder" />
      <Page>
        <ResponsivePageHeader
          title={`${t("salesOrder")} ${
            salesOrderCount > 0 ? "(" + salesOrderCount + ")" : ""
          }`}
        >
          {!isCurrentBusinessArchived() && <SalesOrderPageActions />}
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
          <SalesOrderTable />
        </div>
      </Page>
      {/* <EmptyTransactionState
        type={TRANSACTION_TYPE.salesOrder}
        title="createFirstSalesOrder"
        description="clickToCreateSalesOrder"
        linkTitle="createNewSalesOrder"
        link={isPermissionCreateSale ? "/sales-order/create" : ""}
      /> */}
    </>
  );
}

DashboardLayoutWrapper(SalesOrderPage);
