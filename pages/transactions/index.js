import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { RemarkHoverCard, TextHoverCard } from "@/components/hover-cards";
import { NoResultsIcon, UnfoldIcon } from "@/components/icons";
import { ImageGridWithPreviews } from "@/components/image-preview";
import TransactionRowWrapper from "@/components/transaction-row-wrapper";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { SearchInput } from "@/components/ui/input";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { BodySm } from "@/components/ui/typography";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { DashboardQuickActions } from "@/features/dashboard/components/dashboard-quick-actions";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useTranslation } from "@/lib/next-i18next";
import { NextSeo } from "@/lib/next-seo";
import { formatDateToISOWithTime } from "@/utils";
import React, { useState } from "react";

const ALL_TRANSACTIONS = "all_transactions";

export default function TransactionsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [transactionType, setTransactionType] = useState(ALL_TRANSACTIONS);

  const { data, fetchNextPage, isFetching, isLoading, isFetchingNextPage } =
    useInfiniteTransactions({
      search: debouncedQuery,
      ordering: sortBy,
      start_date: formatDateToISOWithTime(selectedDate.from),
      end_date: formatDateToISOWithTime(selectedDate.to, false),
      type: transactionType === ALL_TRANSACTIONS ? null : transactionType,
    });

  const { data: paymentMethods } = usePaymentAccounts();

  const totalTransactionDBCount = data?.pages?.[0]?.count ?? 0;
  const transactions = data?.pages?.flatMap((page) => page.results) ?? [];
  const totalFetchedTransactionCount = transactions.length;

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalDbRowCount: totalTransactionDBCount,
      totalFetchedCount: totalFetchedTransactionCount,
    });

  return (
    <Page>
      <NextSeo title="allTransactions" />
      <PageHeader
        back
        title={`${t("allTransactions")} (${totalTransactionDBCount})`}
      >
        <PageActions className="flex-row sm:ml-0 md:ml-auto">
          <DashboardQuickActions />
        </PageActions>
      </PageHeader>
      <div className="space-y-6 pt-6">
        <div className="flex items-center gap-x-3">
          <div className="max-w-[384px">
            <SearchInput
              size="slim"
              value={query}
              onValueChange={setQuery}
              placeholder={`${t("searchTransaction")}...`}
            />
          </div>

          <Select value={transactionType} onValueChange={setTransactionType}>
            <SelectTrigger intent="outline">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {filterByOptions.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {t(label)}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="ml-auto"
                size="2"
                iconStart={UnfoldIcon}
                intent="outline"
              >
                {t("sortyBy")}
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                {sortByOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {t(label)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {!isLoading && totalFetchedTransactionCount === 0 ? (
          <Empty className="flex items-center flex-col max-w-[400px]">
            <figure className="mb-2.5 mt-5">
              <NoResultsIcon />
            </figure>
            <EmptyTitle>{t("noTransactionsFound")}</EmptyTitle>
            <EmptyDescription>
              {t("trySearchingForOtherKeywords")}
            </EmptyDescription>
          </Empty>
        ) : (
          <Table
            ref={tableContainerRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>{t("date")}</TableHead>
                <TableHead>{t("transactionType")}</TableHead>
                <TableHead>{t("partyName")}</TableHead>
                <TableHead>{t("totalAmount")}</TableHead>
                <TableHead>{t("remarks")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={5} />
              ) : (
                transactions.map((transaction) => (
                  <TransactionRow
                    key={transaction.idx}
                    transaction={transaction}
                    paymentMethods={paymentMethods}
                  />
                ))
              )}
              {isFetchingNextPage && <TableSkeleton col={5} row={5} />}
            </TableBody>
          </Table>
        )}
      </div>
    </Page>
  );
}

const TransactionRow = ({ transaction, paymentMethods }) => {
  const dateFormatter = useDateFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();
  const transactionTypesWithoutUserAddedSerialNumber = [
    "party-opening-balance",
    "add-money",
    "reduce-money",
    "transfer-balance",
  ];
  return (
    <TransactionRowWrapper
      paymentMethods={paymentMethods}
      transaction={transaction}
    >
      <TableCell>{dateFormatter(transaction.date)}</TableCell>
      <TableCell>
        <div className="flex flex-col gap-1">
          <BodySm>
            {transaction.type_name}{" "}
            {transactionTypesWithoutUserAddedSerialNumber.includes(
              transaction.type,
            )
              ? null
              : `#${
                  transaction.manual_number
                    ? transaction.manual_number
                    : transaction.number
                }`}
          </BodySm>
          <ImageGridWithPreviews
            images={transaction.images.map((image) => image.image)}
          />
        </div>
      </TableCell>
      <TableCell>
        {transaction.party_details?.name ? (
          <TextHoverCard text={transaction.party_details.name} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell>{currencyFormatter(transaction.total_amount ?? 0)}</TableCell>
      <TableCell>
        {transaction.note ? (
          <RemarkHoverCard remark={transaction.note} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
    </TransactionRowWrapper>
  );
};

DashboardLayoutWrapper(TransactionsPage);

const filterByOptions = [
  { label: "allTransactions", value: ALL_TRANSACTIONS },
  { label: "sales", value: "sale" },
  { label: "purchase", value: "purchase" },
  { label: "paymentIn", value: "payment-in" },
  { label: "paymentOut", value: "payment-out" },
  { label: "salesReturn", value: "sale-return" },
  { label: "purchaseReturn", value: "purchase-return" },
  { label: "quotation", value: "estimate" },
];

const sortByOptions = [
  {
    label: "latest",
    value: "-created_on",
  },
  {
    label: "oldest",
    value: "created_on",
  },
  {
    label: "amountLowToHigh",
    value: "total_amount",
  },

  {
    label: "amountHighToLow",
    value: "-total_amount",
  },
];
