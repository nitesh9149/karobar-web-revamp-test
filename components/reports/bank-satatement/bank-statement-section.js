import { SearchInput } from "@/components/ui/input";
import React, { useEffect, useState } from "react";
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
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import {
  cashRelatedReportKeys,
  useReportsBankStatement,
  useReportsBankStatementOverview,
} from "@/features/reports/queries-mutations";
import { keepPreviousData } from "@tanstack/react-query";
import { getReportsBankStatment } from "@/features/reports/services";
import { DateRangeFilter } from "@/components/date-range-filter";
import { format } from "date-fns";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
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
import { formatReportExcelDate } from "@/utils";
import { Skeleton } from "@/components/ui/skeleton";

const BANK_STATEMENT_COLUMN_MAP = [
  { column: "Date", accessor: (value) => formatReportExcelDate(value?.date) },
  {
    column: "Particular",
    accessor: (value) =>
      `${value?.type_title} ${value?.number ? `#${value.number}` : ""}`,
  },
  { column: "Bank Name", accessor: (value) => value?.bank_name },
  { column: "Notes/Remarks", accessor: (value) => value?.note },
  { column: "Money In", accessor: (value) => value?.money_in },
  { column: "Money Out", accessor: (value) => value?.money_out },
];

const BankStatementReportSection = () => {
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const [type, setType] = useState("all");
  const [bankAccount, setBankAccount] = useState("");
  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    from_account: bankAccount ? bankAccount : null,
    type: type === "all" ? null : type,
    start_date: selectedDate?.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsBankStatement(
      {
        ...filterObj,
      },
      { placeholderData: keepPreviousData, enabled: !!bankAccount }
    );

  const { data: overview } = useReportsBankStatementOverview(
    { ...filterObj },
    { enabled: !!bankAccount }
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
    if (accounts && accounts?.length > 1) {
      setBankAccount(accounts[1]?.idx);
    }
  }, [accounts]);

  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="Bank Statement"
          filterObj={filterObj}
          disabled={isLoading || transactionCount < 1}
          pdfProps={{
            totalEntries: transactionCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
            transaction:
              transactionTypes.find((t) => t.value === type)?.label ||
              "All Transactions",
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
          <div className="flex items-start justify-start flex-wrap gap-3">
            <Skeleton className="h-9 w-80 rounded-4" />
            <Skeleton className="h-9 w-[150px] rounded-4" />
            <Skeleton className="h-9 w-40 rounded-4" />
            <Skeleton className="h-9 w-24 rounded-4" />
          </div>
        ) : (
          <div className="flex items-start justify-start flex-wrap gap-3">
            <div className="w-full sm:max-w-80">
              <SearchInput
                value={search}
                onValueChange={(value) => setSearch(value)}
                size="slim"
                placeholder={`Search...`}
              />
            </div>
            <Select value={bankAccount} onValueChange={setBankAccount}>
              <SelectTrigger intent="outline" className="max-w-[150px]">
                <SelectValue placeholder="Select Bank" />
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
                  <div className="text-14 text-center">No results found</div>
                )}
              </SelectContent>
            </Select>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger intent="outline">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-w-[250px]" align="start">
                {transactionTypes.map((option) => (
                  <SelectItemWithItemText
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </div>
        )}
        <ReportCardWrapper>
          {isAccountsLoading ? (
            <ReportCardSkeleton />
          ) : (
            <ReportCard
              amount={overview?.total_amount ?? 0}
              description="Overall Balance"
            />
          )}
        </ReportCardWrapper>
        {!isLoading &&
        !isAccountsLoading &&
        (transactionCount < 1 || accounts?.length < 2) ? (
          <NotFoundSection title="No Transactions Found!" />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[400px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Particular</TableHead>
                <TableHead>Notes/Remarks</TableHead>
                <TableHead>Money In</TableHead>
                <TableHead>Money Out</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading || isAccountsLoading ? (
                <TableSkeleton col={5} />
              ) : (
                transactionData?.map(
                  ({
                    idx,
                    date,
                    note,
                    type_title,
                    number,
                    money_in,
                    money_out,
                  }) => (
                    <TableRow key={idx}>
                      <TableCell>
                        {date ? (
                          <DateTooltip date={date} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {type_title ? (
                          <TextHoverCard
                            text={`${type_title} ${number ? `#${number}` : ""}`}
                          />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {note ? (
                          <TextHoverCard text={note} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>
                        {money_in
                          ? currencyPositionFormatter(money_in)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                      <TableCell>
                        {money_out
                          ? currencyPositionFormatter(money_out)
                          : TABLE_FALLBACK_TEXT}
                      </TableCell>
                    </TableRow>
                  )
                )
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={5} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

const transactionTypes = [
  {
    label: "All Transactions",
    value: "all",
  },
  {
    label: "Sales",
    value: "sale",
  },
  {
    label: "Purchase",
    value: "purchase",
  },
  {
    label: "Payment In",
    value: "payment-in",
  },
  {
    label: "Payment Out",
    value: "payment-out",
  },
  {
    label: "Sales Return",
    value: "sale-return",
  },
  {
    label: "Purchase Return",
    value: "purchase-return",
  },
  {
    label: "Quotation",
    value: "quotation",
  },
];

export { BankStatementReportSection };
