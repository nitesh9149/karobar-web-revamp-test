import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { DateRangeFilter } from "@/components/date-range-filter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { NotFoundSection } from "../not-found-section";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { format, formatDate } from "date-fns";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { keepPreviousData } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { UnfoldIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { formatReportExcelDate, getInvoiceStatus } from "@/utils";
import {
  transactionKeys,
  useInfiniteTransactions,
  useTransactionReportsOverview,
} from "@/features/transaction/queries-mutations";
import { ReportSectionHeaders } from "../report-section-headers";
import { getTransactions } from "@/features/transaction/services";
import { SalesPdf } from "./sales-pdf";
import { TextHoverCard } from "@/components/hover-cards";
import { useRouter } from "next/router";

const SALES_TYPE_TITLE_MAP = {
  sale: "Sales",
  purchase: "Purchase",
  "sale-return": "Sales Return",
  "purchase-return": "Purchase Return",
};

const TRANSACTIONS_URL_MAP = {
  sale: "sales-invoices",
  purchase: "purchase",
  "sale-return": "sales-return",
  "purchase-return": "purchase-return",
};

const getSalesTypeColumns = (type) => [
  {
    column: "Date",
    accessor: (value) => formatReportExcelDate(value?.date),
  },
  {
    column: "Party Name",
    accessor: (value) => value?.party_details?.name,
  },
  {
    column: "Invoice Number",
    accessor: (value) => value?.number,
  },
  {
    column: "Total Amount",
    accessor: (value) => value?.total_amount,
  },
  {
    column:
      type === "sale" || type === "purchase-retutn"
        ? "Received Amount"
        : "Paid Amount",
    accessor: (value) => value?.used_amount,
  },
  {
    column: "Balance Amount",
    accessor: (value) => value?.balance_amount,
  },
];

const SalesReportSection = ({ type = "sale" }) => {
  const router = useRouter();
  const currencyFormatter = useCurrencyPositionFormatter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(salesStatusTypes[0].value);
  const [sortBy, setSortBy] = useState(salesReportSortOptions[0].value);

  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });

  const debouncedSearch = useDebounce(search);
  const filterObj = {
    type,
    search: debouncedSearch,
    page_size: 10,
    start_date: selectedDate.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate.from
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
    invoice_status: status === salesStatusTypes[0]?.value ? null : status,
    ordering: sortBy === salesReportSortOptions[0]?.value ? null : sortBy,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteTransactions(
      { ...filterObj },
      {
        placeholderData: keepPreviousData,
      }
    );

  const { data: overview } = useTransactionReportsOverview({
    ...filterObj,
    type,
  });

  const salesCount = data?.pages?.[0]?.count ?? 0;
  const salesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: salesData?.length,
      totalDbRowCount: salesCount,
    });

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <ReportSectionHeaders
            type={type}
            title={`${SALES_TYPE_TITLE_MAP[type]} Report`}
            filterObj={filterObj}
            pdfProps={{
              type,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              unpaid: overview?.unpaid_amount,
              received: overview?.received_amount,
              paid: overview?.paid_amount,
              totalAmount: overview?.total_amount,
              totalTransactions: overview?.count,
            }}
            disabled={isLoading || salesCount < 1}
            columnMap={getSalesTypeColumns(type)}
            fetchFn={getTransactions}
            querykeyFn={transactionKeys.infiniteList}
            pdfComponent={SalesPdf}
          />
          <div className="flex items-start justify-start flex-wrap gap-3">
            <div className="w-full sm:max-w-80">
              <SearchInput
                value={search}
                onValueChange={(value) => setSearch(value)}
                size="slim"
                placeholder={`Search...`}
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger intent="outline">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                {salesStatusTypes?.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {label}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  className="md:ml-auto"
                  size="2"
                  intent="outline"
                  iconStart={UnfoldIcon}
                >
                  Sort By
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-52" align="end">
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={setSortBy}
                >
                  {salesReportSortOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={label} value={value}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <ReportCardWrapper>
            <ReportCard
              amount={overview?.count ?? 0}
              type="entries"
              description={`Total ${SALES_TYPE_TITLE_MAP[type]}`}
            />
            <ReportCard
              amount={overview?.total_amount ?? 0}
              description={`Total ${SALES_TYPE_TITLE_MAP[type]} Amount`}
            />
            {type === "sale" || type === "purchase-return" ? (
              <ReportCard
                amount={overview?.received_amount ?? 0}
                description="Received"
              />
            ) : (
              <ReportCard
                amount={overview?.paid_amount ?? 0}
                description="Paid"
              />
            )}
            <ReportCard
              amount={overview?.unpaid_amount ?? 0}
              description="Unpaid"
            />
          </ReportCardWrapper>
          <div>
            {!isLoading && salesCount < 1 ? (
              <NotFoundSection />
            ) : (
              <Table
                ref={tableContainerRef}
                containerClassName="max-h-[400px] overflow-y-auto"
                onTableContainerScroll={fetchMoreOnBottomReached}
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Party Name</TableHead>
                    <TableHead>Invoice No.</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>
                      {type === "sale" || type === "purchase-return"
                        ? "Received"
                        : "Paid"}{" "}
                      Amount
                    </TableHead>
                    <TableHead>Balance Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={7} />
                  ) : (
                    salesData?.map(
                      ({
                        idx,
                        party_details,
                        date,
                        number,
                        total_amount,
                        balance_amount,
                        used_amount,
                      }) => (
                        <TableRow
                          key={idx}
                          className="cursor-pointer"
                          onClick={() =>
                            router.push(`/${TRANSACTIONS_URL_MAP[type]}/${idx}`)
                          }
                        >
                          <TableCell>
                            {date ? (
                              <Tooltip>
                                <TooltipTrigger>
                                  {formatDate(date, "MMM dd, yyyy")}
                                </TooltipTrigger>
                                <TooltipContent
                                  title={formatDate(date, "dd MMM yyyy h:mm a")}
                                />
                              </Tooltip>
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}
                          </TableCell>
                          <TableCell>
                            {party_details?.name ? (
                              <TextHoverCard text={party_details.name} />
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}
                          </TableCell>
                          <TableCell>
                            {number ? (
                              <TextHoverCard text={number} />
                            ) : (
                              TABLE_FALLBACK_TEXT
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge
                              intent={
                                getInvoiceStatus(total_amount, used_amount) ===
                                "PAID"
                                  ? "primarySoft"
                                  : getInvoiceStatus(
                                      total_amount,
                                      used_amount
                                    ) === "UNPAID"
                                  ? "errorSoft"
                                  : "cyanSoft"
                              }
                            >
                              {getInvoiceStatus(total_amount, used_amount)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {Number(total_amount)
                              ? currencyFormatter(total_amount ?? 0)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                          <TableCell>
                            {Number(used_amount)
                              ? currencyFormatter(used_amount ?? 0)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                          <TableCell>
                            {Number(balance_amount)
                              ? currencyFormatter(balance_amount ?? 0)
                              : TABLE_FALLBACK_TEXT}
                          </TableCell>
                        </TableRow>
                      )
                    )
                  )}
                  {isFetchingNextPage && <TableSkeleton row={10} col={4} />}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const salesStatusTypes = [
  { label: "All Status", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Partially Paid", value: "partial" },
];

const salesReportSortOptions = [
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

export { SalesReportSection, SALES_TYPE_TITLE_MAP };
