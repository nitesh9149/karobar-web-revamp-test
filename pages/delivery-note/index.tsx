import { useDateRangeFilter } from "@/components/date-range-filter";
import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { Filter, sortByOptions } from "@/components/sales/delivery-note/filter";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import DeliveryNotePageActions from "@/components/sales/delivery-note/delivery-note-page-actions";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { useDeliveryNoteEnabled } from "@/hooks/use-delivery-note-enabled";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import { useState } from "react";

export default function DeliveryNotePage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const debouncedSearchValue = useDebounce(searchTerm);
  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  const isDeliveryNoteEnabled = useDeliveryNoteEnabled();

  const { data, isLoading, hasNextPage, fetchNextPage } =
    useInfiniteTransactions({
      type: "delivery-note",
      page_size: 15,
      ordering: sortBy,
      search: debouncedSearchValue,
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
    });

  const deliveryNotes = data?.pages.flatMap((page) => page.results);
  const deliveryNoteCount = data?.pages?.[0]?.count ?? 0;

  // Only show the onboarding empty state when the business has no delivery notes
  // at all — an empty filtered result keeps the table and its own empty view.
  const isInitialFetch =
    !isLoading &&
    !deliveryNotes?.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    !selectedDate.from &&
    !selectedDate.to;

  if (isInitialFetch) {
    return (
      <>
        <NextSeo title="deliveryNote" />
        <EmptyTransactionState
          type="delivery-note"
          title="createFirstDeliveryNote"
          description="clickToCreateDeliveryNote"
          linkTitle="createNewDeliveryNote"
          link={
            isPermissionCreateSale && isDeliveryNoteEnabled
              ? "/delivery-note/create"
              : ""
          }
        />
      </>
    );
  }

  return (
    <>
      <NextSeo title="deliveryNote" />
      <Page>
        <ResponsivePageHeader
          title={`${t("deliveryNotes")} ${
            deliveryNoteCount > 0 ? "(" + deliveryNoteCount + ")" : ""
          }`}
        >
          {!isCurrentBusinessArchived() && <DeliveryNotePageActions />}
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
          <SalesTable
            type="delivery-note"
            salesList={deliveryNotes}
            isLoading={isLoading}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
          />
        </div>
      </Page>
    </>
  );
}

DashboardLayoutWrapper(DeliveryNotePage);
