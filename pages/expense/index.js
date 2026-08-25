import React, { useState } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { Page, ResponsivePageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import {
  useInfiniteTransactions,
  useSerialNumbers,
} from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { IncomeExpensePageAction } from "@/features/income-expense/components/income-expense-page-action";
import {
  Filter,
  sortByOptions,
} from "@/features/income-expense/components/filter";
import { IncomeExpenseTable } from "@/features/income-expense/components/income-expense-table";
import { AddEditIncomeExpenseDialog } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { Button, ButtonLink } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { PlusIcon } from "@/components/icons";
import { INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING } from "@/features/income-expense/components/add-edit-income-expense-form";
import { useDateRangeFilter } from "@/components/date-range-filter";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

export default function ExpensesPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [category, setCategory] = useState("all");
  const [party, setParty] = useState("");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState("all");
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const debouncedSearchValue = useDebounce(searchTerm);
  const { data: paymentMethods } = usePaymentAccounts();
  const {
    data: serialNumbers,
    isLoading: isSerialLoading,
    isFetching: isSerialFetching,
  } = useSerialNumbers();
  const prevSerialNumber = useIncrementSerialNumber({
    data: serialNumbers,
    type: "expense",
  });

  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useInfiniteTransactions({
      page_size: 15,
      type: "expense",
      ordering: sortBy,
      search: debouncedSearchValue,
      category: category === "all" ? null : category,
      party: party?.idx || null,
      start_date: formatDateToISOWithTime(selectedDate?.from),
      end_date: formatDateToISOWithTime(selectedDate?.to, false),
      from_account: selectedPaymentMode === "all" ? null : selectedPaymentMode,
    });

  const incomeExpenseList = data?.pages.flatMap((page) => page.results);
  const incomeExpenseCount = data?.pages?.[0]?.count ?? 0;

  const isInitialFetch =
    !isLoading &&
    !incomeExpenseList?.length &&
    !debouncedSearchValue &&
    sortBy === sortByOptions[0].value &&
    category === "all" &&
    !party?.idx &&
    selectedPaymentMode === "all" &&
    !selectedDate.from &&
    !selectedDate.to;

  const isPermissionCreateIncomeExpense = useStaffPermissionCheck(
    "create_income_expense",
  );
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  return (
    <>
      <NextSeo title="expense" />
      {!isInitialFetch ? (
        <Page>
          <ResponsivePageHeader
            title={`${t("expenses")} ${
              incomeExpenseCount > 0 ? "(" + incomeExpenseCount + ")" : ""
            }`}
          >
            {!isCurrentBusinessArchived() && (
              <IncomeExpensePageAction
                paymentMethods={paymentMethods}
                prevSerialNumber={prevSerialNumber}
                isSerialLoading={isSerialLoading || isSerialFetching}
                type="expense"
              />
            )}
          </ResponsivePageHeader>
          <div className="space-y-4">
            <Filter
              type="expense"
              paymentMethods={paymentMethods}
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
              party={party}
              setParty={setParty}
            />
            <IncomeExpenseTable
              type="expense"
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
                {t("createYourFirstFill", { text: t("expense") })}
              </EmptyTitle>
              <EmptyDescription>{t("clickToCreateExpense")}</EmptyDescription>
            </EmptyHeader>

            {isPermissionCreateIncomeExpense &&
              !isCurrentBusinessArchived() && (
                <EmptyFooter>
                  {!isPartyWiseExpenseEnabled ? (
                    <AddEditIncomeExpenseDialog
                      type="expense"
                      isDisableSaveAndAddnew={true}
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
                              isBtn: true,
                              type: TRANSACTION_TYPE.expense,
                            });
                          }}
                        >
                          {t("addNewFill", {
                            text: t(
                              INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING["expense"],
                            ),
                          })}
                        </Button>
                      </DialogTrigger>
                    </AddEditIncomeExpenseDialog>
                  ) : (
                    <ButtonLink
                      iconStart={PlusIcon}
                      size="2"
                      href="/expense/create"
                      onClick={() => {
                        mixpanel.trackTransactionCTA({
                          isBtn: true,
                          type: TRANSACTION_TYPE.expense,
                        });
                      }}
                    >
                      {t("addNewFill", {
                        text: t(
                          INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING["expense"],
                        ),
                      })}
                    </ButtonLink>
                  )}
                </EmptyFooter>
              )}
          </Empty>
        </section>
      )}
    </>
  );
}

DashboardLayoutWrapper(ExpensesPage);
