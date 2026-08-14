import { SearchInput } from "@/components/ui/input";
import React, { use, useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { isToday, isYesterday } from "date-fns";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDaybookReportsOverview } from "@/features/transaction/queries-mutations";
import { DaybookPdf } from "./day-book-pdf";
import {
  transactionRelatedKeys,
  useReportsDayBook,
} from "@/features/reports/queries-mutations";
import { getReportsDayBook } from "@/features/reports/services";
import { keepPreviousData } from "@tanstack/react-query";
import { getNameFromTransactionType } from "../all-transactions-report/all-transactions-report-section";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "@/components/icons";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { Button } from "@/components/ui/button";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import mixpanel from "@/lib/mixpanel";
import { formatDateToISOWithTime } from "@/utils";
import { useTranslation } from "@/lib/next-i18next";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { BodySm } from "@/components/ui/typography";

const DayBookReportSection = ({ type }) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const debouncedSearch = useDebounce(search);

  const DAY_BOOK_COLUMN_MAP = [
    {
      column: "transactionType",
      accessor: (value) => `${value?.type_title}`,
    },
    {
      column: "billNo",
      accessor: (value) =>
        value?.manual_number
          ? `${value.manual_number}`
          : value?.number
            ? `${value.number}`
            : "",
    },
    {
      column: "name",
      accessor: (value) => {
        const name = getNameFromTransactionType(value, t);

        return value?.type === "expense" && value?.party_name
          ? `${name} (${value.party_name})`
          : name;
      },
    },
    {
      type: "amount",
      column: "totalAmount",
      accessor: (value) => value?.total_amount,
    },
    {
      type: "amount",
      column: "moneyIn",
      accessor: (value) => value?.money_in,
    },
    {
      type: "amount",
      column: "moneyOut",
      accessor: (value) => value?.money_out,
    },
  ];

  const filterObj = {
    page_size: 10,
    ordering: "-created_on",
    search: debouncedSearch,
    start_date: formatDateToISOWithTime(selectedDate),
    end_date: formatDateToISOWithTime(selectedDate, false),
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsDayBook({ ...filterObj }, { placeholderData: keepPreviousData });

  const { data: overview } = useDaybookReportsOverview({ ...filterObj }, {});
  const { data: paymentMethods } = usePaymentAccounts();

  const transactionCount = data?.pages?.[0]?.count ?? 0;
  const transactionData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: transactionData?.length,
      totalDbRowCount: transactionCount,
    });

  useEffect(() => {
    if (debouncedSearch) {
      mixpanel.trackViewReportFilters({ type, search: debouncedSearch });
    }
  }, [debouncedSearch, type]);

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <ReportSectionHeaders
            title="dayBookReport"
            count={transactionCount}
            filterObj={filterObj}
            pdfProps={{
              moneyIn: overview?.money_in,
              moneyOut: overview?.money_out,
              totalSales: overview?.total_sales,
              totalPurchases: overview?.total_purchases,
              totalAmount: overview?.total_amount,
              totalTransactions: overview?.count,
              currentDate: selectedDate,
            }}
            disabled={isLoading || transactionCount < 1}
            columnMap={DAY_BOOK_COLUMN_MAP}
            fetchFn={getReportsDayBook}
            querykeyFn={transactionRelatedKeys.dayBookInfiniteList}
            pdfComponent={DaybookPdf}
          />
          <div className="flex items-start justify-start flex-wrap gap-3">
            <div className="w-full sm:max-w-80">
              <SearchInput
                size="slim"
                value={search}
                placeholder={`${t("searchEntries")}...`}
                onValueChange={(value) => setSearch(value)}
              />
            </div>
            <DayBookDatePicker
              date={selectedDate}
              setDate={(date) => {
                setSelectedDate(date);
                mixpanel.trackViewReportFilters({ type, date });
              }}
            />
          </div>
          <ReportCardWrapper count={transactionCount}>
            <ReportCard
              type="entries"
              amount={overview?.count ?? 0}
              description="totalEntries"
            />
            <ReportCard
              amount={overview?.money_in ?? 0}
              description="moneyIn"
            />
            <ReportCard
              amount={overview?.money_out ?? 0}
              description="moneyOut"
            />
            <ReportCard
              amount={overview?.total_amount ?? 0}
              description="netAmount"
              info={`${t("moneyIn")} - ${t("moneyOut")}`}
            />

            <ReportCard
              amount={overview?.total_sales ?? 0}
              description="totalSales"
              info={`${t("sales")} -  ${t("salesReturn")}`}
            />

            <ReportCard
              amount={overview?.total_purchases ?? 0}
              description="totalPurchases"
              info={`${t("purchase")} - ${t("purchaseReturn")}`}
            />
          </ReportCardWrapper>
          <div>
            {!isLoading && transactionCount < 1 ? (
              <NotFoundSection />
            ) : (
              <Table
                ref={tableContainerRef}
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("transactionType")}</TableHead>
                    <TableHead>{t("name")}</TableHead>
                    <TableHead>{t("totalAmount")}</TableHead>
                    <TableHead>{t("moneyIn")}</TableHead>
                    <TableHead>{t("moneyOut")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={5} />
                  ) : (
                    transactionData?.map((transaction) => (
                      <TransactionRow
                        key={transaction.idx}
                        transaction={transaction}
                        paymentMethods={paymentMethods}
                      />
                    ))
                  )}
                  {isFetchingNextPage && <TableSkeleton row={10} col={5} />}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const TransactionRow = ({ transaction, paymentMethods }) => {
  const currencyFormatter = useCurrencyPositionFormatter();

  const translatedTypeWithNumber = useTranslatedTypeWithNumber()({
    type: transaction.type,
    number: transaction.number,
    manualNumber: transaction.manual_number,
  });
  const { t } = useTranslation();

  return (
    <TransactionRowWrapper
      transaction={transaction}
      paymentMethods={paymentMethods}
    >
      <TableCell className="max-w-52">
        {translatedTypeWithNumber || TABLE_FALLBACK_TEXT}{" "}
      </TableCell>
      <TableCell className="max-w-48">
        {getNameFromTransactionType(transaction, t)}
        {transaction?.type === "expense" && transaction?.party_name && (
          <BodySm className="mt-1">{` ${transaction.party_name}`}</BodySm>
        )}
      </TableCell>
      <TableCell>
        {transaction?.total_amount
          ? currencyFormatter(transaction.total_amount ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.money_in
          ? currencyFormatter(transaction.money_in ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.money_out
          ? currencyFormatter(transaction.money_out ?? 0)
          : TABLE_FALLBACK_TEXT}
      </TableCell>
    </TransactionRowWrapper>
  );
};

const DayBookDatePicker = React.forwardRef(
  ({ placeholder, date, disabled, setDate, prevDateDisabled = false }, ref) => {
    const { t } = useTranslation();
    const dateFormatter = useDateFormatter();
    const [open, setOpen] = React.useState(false);
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            intent="outline"
            size="2"
            disabled={disabled}
            iconEnd={CalendarIcon}
            className="pl-3 text-default-secondary font-normal h-9 text-14 disabled:hover:text-default-secondary"
          >
            {date
              ? isToday(date)
                ? t("today")
                : isYesterday(date)
                  ? t("yesterday")
                  : dateFormatter(date)
              : (placeholder ?? t("pickADate"))}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" sideOffset="1">
          <Calendar
            defaultMonth={date}
            initialFocus
            mode="single"
            selected={date}
            onSelect={(date) => {
              setOpen(false);
              const currentDateAndTime = new Date();
              const dateWithTimeAttached = new Date(
                date.getFullYear(),
                date.getMonth(),
                date.getDate(),
                currentDateAndTime.getHours(),
                currentDateAndTime.getMinutes(),
                currentDateAndTime.getSeconds(),
                currentDateAndTime.getMilliseconds(),
              );
              setDate(dateWithTimeAttached);
            }}
            disabled={
              prevDateDisabled
                ? (date) => {
                    return isBefore(
                      date,
                      new Date(new Date().setHours(0, 0, 0, 0)),
                    );
                  }
                : false
            }
          />
        </PopoverContent>
      </Popover>
    );
  },
);

DayBookDatePicker.displayName = "DayBookDatePicker";

export { DayBookReportSection };
