import { AddTransactionDropdownMenu } from "@/components/add-transaction-dropdown-menu";
import { DateRangeFilter } from "@/components/date-range-filter";
import { RemarkHoverCard, TextHoverCard } from "@/components/hover-cards";
import { NoResultsIcon, PlusIcon, UnfoldIcon } from "@/components/icons";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { Button, ButtonLink } from "@/components/ui/button";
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
import { useInfiniteTransactions } from "@/features/transaction/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useBusinessStore } from "@/stores/business";
import { formatBackendDate } from "@/utils";
import React, { Fragment, useState } from "react";

const ALL_TRANSACTIONS = "all_transactions";

export default function TransactionsPage() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const dateFormatter = useDateFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();

  const [transactionType, setTransactionType] = useState(ALL_TRANSACTIONS);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    to: undefined,
  });

  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

  const { data, fetchNextPage, isFetching, isLoading, isFetchingNextPage } =
    useInfiniteTransactions({
      search: debouncedQuery,
      start_date: selectedDate.from
        ? formatBackendDate(selectedDate.from)
        : null,
      ordering: sortBy,
      end_date: selectedDate.from ? formatBackendDate(selectedDate.to) : null,
      type: transactionType === ALL_TRANSACTIONS ? null : transactionType,
    });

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

  const transactionTypesWithoutUserAddedSerialNumber = [
    "party-opening-balance",
    "add-money",
    "reduce-money",
    "transfer-balance",
  ];

  return (
    <Page>
      <PageHeader back title={`All Transactions (${totalTransactionDBCount})`}>
        <PageActions>
          {isPersonalFinance ? null : (
            <Fragment>
              <ButtonLink
                size="2"
                iconStart={PlusIcon}
                href="/sales-invoices/create-sales"
              >
                Add Sales
              </ButtonLink>

              <ButtonLink
                size="2"
                intent="blue"
                iconStart={PlusIcon}
                href="/sales-invoices/create-sales"
              >
                Add Purchase
              </ButtonLink>
            </Fragment>
          )}

          <AddTransactionDropdownMenu
            hideSales={!isPersonalFinance}
            hidePurchase={!isPersonalFinance}
          >
            <Button size="2" intent="outline" iconStart={UnfoldIcon}>
              Add More
            </Button>
          </AddTransactionDropdownMenu>
        </PageActions>
      </PageHeader>
      <div className="space-y-6 pt-6">
        <div className="flex items-center gap-x-3">
          <div className="max-w-[384px">
            <SearchInput
              size="slim"
              value={query}
              placeholder="Search transactions..."
              onValueChange={setQuery}
            />
          </div>

          <Select value={transactionType} onValueChange={setTransactionType}>
            <SelectTrigger intent="outline">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {filterByOptions.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {label}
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
                Sort By
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                {sortByOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {label}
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
            <EmptyTitle>No Transactions Found</EmptyTitle>
            <EmptyDescription>
              Try searching for other keywords
            </EmptyDescription>
          </Empty>
        ) : (
          <Table
            ref={tableContainerRef}
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Transaction Type</TableHead>
                <TableHead>Party Name</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={5} />
              ) : (
                transactions.map((transaction) => (
                  <TableRow key={transaction.idx}>
                    <TableCell>{dateFormatter(transaction.date)}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <BodySm>
                          {transaction.type_name}{" "}
                          {transactionTypesWithoutUserAddedSerialNumber.includes(
                            transaction.type
                          )
                            ? null
                            : `#${transaction.number}`}
                        </BodySm>
                        <ImageGridWithPreviews
                          images={transaction.images.map(
                            (image) => image.image
                          )}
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
                    <TableCell>
                      {currencyFormatter(transaction.total_amount ?? 0)}
                    </TableCell>
                    <TableCell>
                      {transaction.note ? (
                        <RemarkHoverCard remark={transaction.note} />
                      ) : (
                        TABLE_FALLBACK_TEXT
                      )}
                    </TableCell>
                  </TableRow>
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

DashboardLayoutWrapper(TransactionsPage);

const filterByOptions = [
  { label: "All Transactions", value: ALL_TRANSACTIONS },
  { label: "Sales", value: "sale" },
  { label: "Purchase", value: "purchase" },
  { label: "Payment In", value: "payment-in" },
  { label: "Payment Out", value: "payment-out" },
  { label: "Sales Return", value: "sale-return" },
  { label: "Purchase Return", value: "purchase-return" },
  { label: "Quotation", value: "estimate" },
];

const sortByOptions = [
  {
    label: "Latest",
    value: "-created_on",
  },
  {
    label: "Oldest",
    value: "created_on",
  },
  {
    label: "Amount: Low to High",
    value: "total_amount",
  },

  {
    label: "Amount: High to Low",
    value: "-total_amount",
  },
];
