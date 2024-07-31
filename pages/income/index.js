import React, { useState } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { NextSeo } from "next-seo";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { IncomeExpensePageAction } from "@/components/income-expense/income-expense-page-action";
import { Filter, sortByOptions } from "@/components/income-expense/filter";
import { IncomeExpenseTable } from "@/components/income-expense/income-expense-table";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useDebounce } from "@/hooks/use-debounce";
import { formatBackendDate } from "@/utils";
import { AddEditIncomeExpenseDialog } from "@/components/income-expense/add-edit-income-expense-dialog";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import {
  useInfiniteTransactions,
  useSerialNumbers,
} from "@/features/transaction/queries-mutations";

export default function IncomesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [category, setCategory] = useState("all");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  const { data: paymentMethods } = usePaymentAccounts();
  const { data: serialNumbers } = useSerialNumbers();
  const prevSerialNumber =
    serialNumbers?.["income"][0].last_number === 0
      ? "0"
      : serialNumbers?.["income"][0].last_number;
  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInfiniteTransactions({
      type: "income",
      page_size: 15,
      search: debouncedSearchValue,
      start_date: formatBackendDate(selectedDate?.from),
      end_date: formatBackendDate(selectedDate?.to),
      ordering: sortBy,
      category: category === "all" ? null : category,
    });
  const incomeExpenseList = data?.pages.flatMap((page) => page.results);
  const incomeExpenseCount = data?.pages?.[0]?.count ?? 0;
  const isInitialFetch =
    !isLoading &&
    !incomeExpenseList?.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    category === "all" &&
    !selectedDate.from &&
    !selectedDate.to;
  return (
    <>
      <NextSeo title="Incomes" />
      {!isInitialFetch ? (
        <Page>
          <ResponsivePageHeader
            title={`Incomes ${
              incomeExpenseCount > 0 ? "(" + incomeExpenseCount + ")" : ""
            }`}
          >
            <IncomeExpensePageAction
              paymentMethods={paymentMethods}
              prevSerialNumber={prevSerialNumber}
              type="income"
            />
          </ResponsivePageHeader>
          <div className="space-y-4">
            <Filter
              type="income"
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              sortBy={sortBy}
              setSortBy={setSortBy}
              category={category}
              setCategory={setCategory}
            />
            <IncomeExpenseTable
              type="income"
              incomeExpenseList={incomeExpenseList}
              incomeExpenseCount={incomeExpenseCount}
              isLoading={isLoading}
              isFetching={isFetching}
              fetchNextPage={fetchNextPage}
              isFetchingNextPage={isFetchingNextPage}
            />
          </div>
        </Page>
      ) : (
        <section className="h-full grid place-items-center">
          <Empty className="max-w-[400px]">
            <div className="m-auto pb-6 flex justify-center">
              <Image
                className="w-[200px] h-[222px] object-contain"
                src="/img/empty-transaction.png"
                width={200}
                height={222}
                alt="empty transaction image"
              />
            </div>
            <EmptyHeader>
              <EmptyTitle className="font-semibold">
                Create Your First Income
              </EmptyTitle>
              <EmptyDescription>
                Click on the create income button and start managing your
                incomes.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyFooter>
              <AddEditIncomeExpenseDialog
                type="income"
                paymentMethods={paymentMethods}
                prevSerialNumber={prevSerialNumber}
              />
            </EmptyFooter>
          </Empty>
        </section>
      )}
    </>
  );
}
DashboardLayoutWrapper(IncomesPage);
