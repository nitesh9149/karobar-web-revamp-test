import { EmptyTransactionState } from "@/components/empty-transaction-state";
import { Filter, sortByOptions } from "@/components/sales/quotations/filter";
import { QuotationsPageAction } from "@/components/sales/quotations/quotation-page-actions";
import { SalesTable } from "@/components/sales/sales-invoices/sales-table";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import { useState } from "react";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

export default function QuotationListPage() {
  const { t } = useTranslation();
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
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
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

  const isPermissionCreateSale = useStaffPermissionCheck("create_sale");
  return (
    <>
      <NextSeo title="quotations" />
      {!isInitialFetch ? (
        <Page>
          <ResponsivePageHeader
            title={`${t("quotations")} ${
              quotationCount > 0 ? "(" + quotationCount + ")" : ""
            }`}
          >
            {!isCurrentBusinessArchived() && <QuotationsPageAction />}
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
          type={TRANSACTION_TYPE.quotation}
          title="createFirstQuotation"
          description="clickToCreateQuotation"
          linkTitle="createNewQuotation"
          link={isPermissionCreateSale ? "/quotations/create" : ""}
        />
      )}
    </>
  );
}

DashboardLayoutWrapper(QuotationListPage);
