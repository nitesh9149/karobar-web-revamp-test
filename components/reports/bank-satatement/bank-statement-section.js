import { SearchInput } from "@/components/ui/input";
import React, { Fragment, useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { NotFoundSection } from "../not-found-section";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import {
  cashRelatedReportKeys,
  useReportsBankStatement,
  useReportsBankStatementOverview,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { getReportsBankStatment } from "@/features/reports/services";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import {
  ReportCard,
  ReportCardSkeleton,
  ReportCardWrapper,
} from "../report-card";
import { DateTooltip } from "@/components/date-tooltip";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { BankStatementPdf } from "./bank-statement-pdf";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/router";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import mixpanel from "@/lib/mixpanel";
import { formatDateToISOWithTime } from "@/utils";
import { getTransferBalanceMssg } from "@/features/reports/utils";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { BodySm } from "@/components/ui/typography";

const BANK_STATEMENT_COLUMN_MAP = [
  { column: "date", accessor: (value) => value?.date, type: "date" },
  {
    column: "particular",
    accessor: ({
      type,
      type_title,
      from_account_name,
      to_account_name,
      category_title,
      party_name,
    }) => {
      if (TRANSACTION_TYPE.transferBalance === type) {
        return getTransferBalanceMssg(from_account_name, to_account_name);
      }

      if (type !== TRANSACTION_TYPE.expense) return type_title;

      const category = category_title ? ` - ${category_title}` : "";
      const party = party_name ? ` (${party_name})` : "";

      return `${type_title}${category}${party}`;
    },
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
  { column: "bankName", accessor: (value) => value?.bank_name },
  { column: "notesSlashRemarks", accessor: (value) => value?.note },
  {
    type: "amount",
    column: "moneyIn",
    accessor: (value) => Math.abs(value?.money_in ?? 0),
  },
  {
    type: "amount",
    column: "moneyOut",
    accessor: (value) => Math.abs(value?.money_out ?? 0),
  },
  {
    type: "amount",
    column: "balance",
    accessor: (value) => value?.total ?? 0,
  },
];

const BankStatementReportSection = ({ type }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const initialId = router?.query?.paymentAccountId;
  const initialName = router?.query?.paymentAccountName;
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const { data: paymentMethods } = usePaymentAccounts();
  const [bankAccount, setBankAccount] = useState(initialId || "");
  const [bankName, setBankName] = useState(initialName || "");
  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    from_account: bankAccount ? bankAccount : null,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsBankStatement(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData, enabled: !!bankAccount },
    );

  const { data: overview } = useReportsBankStatementOverview(
    { ...filterObj },
    { enabled: !!bankAccount },
  );

  const { data: accounts, isLoading: isAccountsLoading } = usePaymentAccounts();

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
    if (!initialId && accounts && accounts?.length > 1) {
      setBankAccount(accounts[1]?.idx);
      setBankName(accounts[1]?.account_name);
    }
  }, [accounts, initialId]);

  useEffect(() => {
    if (debouncedSearch) {
      mixpanel.trackViewReportFilters({
        type,
        search: debouncedSearch,
      });
    }
  }, [debouncedSearch, type]);

  return (
    <Fragment>
      <NextSeo
        title={t(bankName ? "bankStatement" : "bankStatementFill", {
          bankName,
        })}
      />
      <div className="h-full pb-6">
        <div className="space-y-4">
          <ReportSectionHeaders
            count={transactionCount}
            title="bankStatement"
            filterObj={filterObj}
            disabled={isLoading || transactionCount < 1}
            pdfProps={{
              totalEntries: transactionCount,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              bankName:
                accounts?.find((account) => account?.idx === bankAccount)
                  ?.account_name || "",
              totalAmount: overview?.total_amount,
            }}
            columnMap={BANK_STATEMENT_COLUMN_MAP}
            fetchFn={getReportsBankStatment}
            querykeyFn={cashRelatedReportKeys.bankStatementInfiniteList}
            pdfComponent={BankStatementPdf}
          />
          {isAccountsLoading ? (
            <div className="flex flex-wrap items-start justify-start gap-3">
              <Skeleton className="h-9 w-80 rounded-4" />
              <Skeleton className="h-9 w-[150px] rounded-4" />
              <Skeleton className="w-40 h-9 rounded-4" />
              <Skeleton className="w-24 h-9 rounded-4" />
            </div>
          ) : (
            <div className="flex flex-wrap items-start justify-start gap-3">
              <div className="w-full sm:max-w-80">
                <SearchInput
                  size="slim"
                  value={search}
                  placeholder={`${t("search")}...`}
                  onValueChange={(value) => setSearch(value)}
                />
              </div>

              <Select
                value={bankAccount}
                onValueChange={(value) => {
                  setBankAccount(value);
                  mixpanel.trackViewReportFilters({
                    type,
                    paymentAccount: value,
                  });
                }}
              >
                <SelectTrigger intent="outline" className="max-w-[150px]">
                  <SelectValue placeholder={t("selectBank")} />
                </SelectTrigger>
                <SelectContent className="max-w-[250px]" align="start">
                  {!isAccountsLoading && accounts?.length > 1 ? (
                    accounts
                      .filter((acc) => acc.account_type !== "cash")
                      .map(({ idx, account_name }) => (
                        <SelectItemWithItemText key={idx} value={idx}>
                          {account_name}
                        </SelectItemWithItemText>
                      ))
                  ) : (
                    <div className="text-center text-14">
                      {t("noResultsFound")}
                    </div>
                  )}
                </SelectContent>
              </Select>

              <DateRangeFilter
                selected={selectedDate}
                onSelect={(range) => {
                  setSelectedDate(range);
                  mixpanel.trackViewReportFilters({ type, dateRange: range });
                }}
              />
            </div>
          )}
          <ReportCardWrapper count={transactionCount}>
            {isAccountsLoading ? (
              <ReportCardSkeleton />
            ) : (
              <ReportCard
                description="closingBalance"
                amount={overview?.total_amount ?? 0}
              />
            )}
          </ReportCardWrapper>
          {!isLoading &&
          !isAccountsLoading &&
          (transactionCount < 1 || accounts?.length < 2) ? (
            <NotFoundSection />
          ) : (
            <Table
              ref={tableContainerRef}
              onTableContainerScroll={fetchMoreOnBottomReached}
            >
              <TableHeader>
                <TableRow>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("particular")}</TableHead>
                  <TableHead>{t("notesSlashRemarks")}</TableHead>
                  <TableHead>{t("moneyIn")}</TableHead>
                  <TableHead>{t("moneyOut")}</TableHead>
                  <TableHead>{t("balance")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading || isAccountsLoading ? (
                  <TableSkeleton col={6} />
                ) : (
                  transactionData?.map((transaction) => (
                    <TransactionRow
                      key={transaction.idx}
                      transaction={transaction}
                      paymentMethods={paymentMethods}
                    />
                  ))
                )}
                {isFetchingNextPage && <TableSkeleton row={10} col={6} />}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </Fragment>
  );
};

const TransactionRow = ({ transaction, paymentMethods }) => {
  const translateTypeWithNumber = useTranslatedTypeWithNumber();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <TransactionRowWrapper
      transaction={transaction}
      paymentMethods={paymentMethods}
    >
      <TableCell>
        {transaction?.date ? (
          <DateTooltip date={transaction.date} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell className="max-w-44">
        {transaction.type === TRANSACTION_TYPE.transferBalance
          ? getTransferBalanceMssg(
              transaction.from_account_name,
              transaction.to_account_name,
            )
          : `${translateTypeWithNumber({
              type: transaction.type,
              manualNumber: transaction.manualNumber,
              number: transaction.number,
            })} ${transaction?.type === TRANSACTION_TYPE.expense ? `- ${transaction?.category_title}` : ``} `}

        {/* {transaction?.type === TRANSACTION_TYPE.expense &&
          transaction?.party_name && (
            <BodySm className="mt-1">{` ${transaction.party_name}`}</BodySm>
          )} */}
      </TableCell>
      <TableCell>
        {transaction?.note ? (
          <TextHoverCard text={transaction.note} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell>
        {transaction?.money_in
          ? currencyPositionFormatter(Math.abs(transaction.money_in))
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {transaction?.money_out
          ? currencyPositionFormatter(Math.abs(transaction.money_out))
          : TABLE_FALLBACK_TEXT}
      </TableCell>
      <TableCell>
        {currencyPositionFormatter(transaction?.total ?? 0)}
      </TableCell>
    </TransactionRowWrapper>
  );
};

export { BankStatementReportSection };
