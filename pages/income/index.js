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
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import {
  useInfiniteTransactions,
  useSerialNumbers,
} from "@/features/transaction/queries-mutations";
import { IncomeExpensePageAction } from "@/features/income-expense/components/income-expense-page-action";
import {
  Filter,
  sortByOptions,
} from "@/features/income-expense/components/filter";
import { IncomeExpenseTable } from "@/features/income-expense/components/income-expense-table";
import { AddEditIncomeExpenseDialog } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { DialogTrigger } from "@radix-ui/react-dialog";
import { PlusIcon } from "@/components/icons";
import { INCOME_EXPENSE_TYPE_TITLE_MAPPING } from "@/features/income-expense/components/add-edit-income-expense-form";
import { Button } from "@/components/ui/button";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

export default function IncomesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState("all");

  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  const { data: paymentMethods } = usePaymentAccounts();

  const {
    data: serialNumbers,
    isLoading: isSerialLoading,
    isFetching: isSerialFetching,
  } = useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    data: serialNumbers,
    type: "income",
  });

  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInfiniteTransactions({
      type: "income",
      page_size: 15,
      search: debouncedSearchValue,
      from_account: selectedPaymentMode === "all" ? null : selectedPaymentMode,
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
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
    selectedPaymentMode === "all" &&
    !selectedDate.from &&
    !selectedDate.to;

  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );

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
            {!isCurrentBusinessArchived() && (
              <IncomeExpensePageAction
                isSerialLoading={isSerialLoading || isSerialFetching}
                paymentMethods={paymentMethods}
                prevSerialNumber={prevSerialNumber}
                type="income"
              />
            )}
          </ResponsivePageHeader>
          <div className="space-y-4">
            <Filter
              type="income"
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              selectedPaymentMode={selectedPaymentMode}
              setSelectedPaymentMode={setSelectedPaymentMode}
              sortBy={sortBy}
              setSortBy={setSortBy}
              category={category}
              setCategory={setCategory}
              paymentMethods={paymentMethods}
            />
            <IncomeExpenseTable
              type="income"
              incomeExpenseList={incomeExpenseList}
              incomeExpenseCount={incomeExpenseCount}
              paymentMethods={paymentMethods}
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
            {isPermissionCreateIncomeExpense &&
              !isCurrentBusinessArchived() && (
                <EmptyFooter>
                  <AddEditIncomeExpenseDialog
                    type="income"
                    isSerialLoading={isSerialLoading || isSerialFetching}
                    paymentMethods={paymentMethods}
                    prevSerialNumber={prevSerialNumber}
                  >
                    <DialogTrigger asChild>
                      <Button
                        iconStart={PlusIcon}
                        size="2"
                        onClick={() => {
                          mixpanel.trackTransactionCTA({
                            type: TRANSACTION_TYPE.income,
                            isBtn: true,
                          });
                        }}
                      >
                        Add New {INCOME_EXPENSE_TYPE_TITLE_MAPPING["income"]}
                      </Button>
                    </DialogTrigger>
                  </AddEditIncomeExpenseDialog>
                </EmptyFooter>
              )}
          </Empty>
        </section>
      )}
    </>
  );
}

DashboardLayoutWrapper(IncomesPage);
