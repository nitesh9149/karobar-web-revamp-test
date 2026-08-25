import { SearchInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UnfoldIcon } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { ReportCard, ReportCardWrapper } from "../report-card";
import { NotFoundSection } from "../not-found-section";
import { RemarkHoverCard, TextHoverCard } from "@/components/hover-cards";
import { DATE_FILTERS, TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useAllIncomeExpenseCategories } from "@/features/income-expense/queries-mutations";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ReportSectionHeaders } from "../report-section-headers";
import {
  transactionRelatedKeys,
  useReportsCombinedIncomeExpenseList,
  useReportsCombinedIncomeExpenseOverview,
} from "@/features/reports/queries-mutations";
import { DateTooltip } from "@/components/date-tooltip";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { getReportsCombinedIncomeExpenseTransactions } from "@/features/reports/services";
import TransactionRowWrapper from "../../transaction-row-wrapper";
import mixpanel from "@/lib/mixpanel";
import { formatDateToISOWithTime, getManualOrNumber } from "@/utils";
import { useTranslation } from "@/lib/next-i18next";
import { IncomeExpenseTransactionPdf } from "./income-expense-transaction-pdf";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { ReportsPartyCombobox } from "../party-statement/reports-party-combobox";
import { BodySm } from "@/components/ui/typography";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

const INCOME_EXPENSE_TRANSACTION_COLUMN_MAP = (hasPartyFilter) => [
  {
    type: "date",
    column: "date",
    accessor: (value) => value?.date,
  },
  {
    column: "billNo",
    accessor: (value) =>
      getManualOrNumber(value.manual_number, value.number, false),
  },
  {
    column: "type",
    accessor: (value) => value?.type_title,
  },

  {
    column: "category",
    accessor: (value) =>
      value?.party_name && !hasPartyFilter
        ? `${value?.category_title ?? ""} (${value.party_name})`
        : value?.category_title,
  },

  { column: "paymentMode", accessor: (value) => value?.from_account_name },
  {
    type: "amount",
    showTotal: true,
    accessor: (value) => value?.total_amount,
    column: "totalAmount",
  },
  {
    type: "remarks",
    column: "notesSlashRemarks",
    accessor: (value) => value?.note,
  },
];

const IncomeExpenseTransactionSection = () => {
  const { t } = useTranslation();
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [party, setParty] = useState("");

  const [selectedType, setSelectedType] = useState(
    reportTransactionTypes[0].value,
  );
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);

  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });

  const debouncedSearch = useDebounce(search);
  const { data: paymentMethods } = usePaymentAccounts();

  const { data: categories } = useAllIncomeExpenseCategories({
    params: {
      type: selectedType === "both" ? "" : selectedType,
    },
  });

  const filterObj = {
    type: selectedType === "both" ? "" : selectedType,
    page_size: 10,
    ordering: sortBy,
    search: debouncedSearch,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
    category: category === "all" ? null : category,
    party:
      selectedType === "expense" && isPartyWiseExpenseEnabled
        ? party?.idx || null
        : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useReportsCombinedIncomeExpenseList({ ...filterObj });

  const { data: overview } = useReportsCombinedIncomeExpenseOverview({
    ...filterObj,
  });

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
      mixpanel.trackViewReportFilters({
        search: debouncedSearch,
        selectedType,
      });
    }
  }, [selectedType, debouncedSearch]);

  return (
    <>
      <div className="h-full mb-6">
        <div className="h-full space-y-4">
          <ReportSectionHeaders
            count={transactionCount}
            title="incomeExpenseReport"
            filterObj={filterObj}
            disabled={isLoading || transactionCount < 1}
            pdfProps={{
              type: selectedType,
              totalIncome: overview?.total_income ?? 0,
              totalExpense: overview?.total_expense ?? 0,
              netAmount: overview?.total ?? 0,
              totalEntries: transactionCount,
              fromDate: selectedDate?.from,
              toDate: selectedDate?.to,
              category:
                categories?.find((cat) => cat.idx === category)?.name ||
                t("allCategory"),
              hasPartyFilter: Boolean(party),
              partyName: party?.name,
            }}
            columnMap={INCOME_EXPENSE_TRANSACTION_COLUMN_MAP(Boolean(party))}
            fetchFn={getReportsCombinedIncomeExpenseTransactions}
            querykeyFn={transactionRelatedKeys.incomeExpenseInfiniteList}
            pdfComponent={IncomeExpenseTransactionPdf}
          />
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
              value={selectedType}
              onValueChange={(transactionType) => {
                setSelectedType(transactionType);
                setCategory("all");
                setParty("");
                mixpanel.trackViewReportFilters({
                  selectedType,
                  transactionType,
                });
              }}
            >
              <SelectTrigger intent="outline">
                <SelectValue placeholder={t("both")} />
              </SelectTrigger>
              <SelectContent>
                {reportTransactionTypes?.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {t(label)}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            {selectedType !== "both" && (
              <Select
                value={category}
                onValueChange={(value) => {
                  setCategory(value);
                  mixpanel.trackViewReportFilters({
                    selectedType,
                    incomeExpenseCategory: category,
                  });
                }}
              >
                <SelectTrigger intent="outline" className="max-w-[150px]">
                  <SelectValue placeholder={t("allCategory")} />
                </SelectTrigger>
                <SelectContent className="max-w-[200px]">
                  <SelectItemWithItemText value="all">
                    {t("allCategory")}
                  </SelectItemWithItemText>
                  {categories?.map(({ name, idx }) => (
                    <SelectItemWithItemText key={idx} value={idx}>
                      {name}
                    </SelectItemWithItemText>
                  ))}
                </SelectContent>
              </Select>
            )}
            {selectedType === "expense" && isPartyWiseExpenseEnabled && (
              <ReportsPartyCombobox
                value={party}
                autoFocus={false}
                placeholder="selectParty"
                onChange={(value) => {
                  setParty(value);
                  mixpanel.trackViewReportFilters({
                    selectedType,
                    party: value?.idx,
                  });
                }}
                className="w-auto min-w-[80px] max-w-[220px] pr-8 [field-sizing:content] placeholder:text-default cursor-pointer"
                contentClassname="w-[300px]"
              />
            )}
            <DateRangeFilter
              selected={selectedDate}
              onSelect={(range) => {
                setSelectedDate(range);
                mixpanel.trackViewReportFilters({
                  selectedType,
                  dateRange: range,
                });
              }}
            />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="2"
                  intent="outline"
                  className="md:ml-auto"
                  iconStart={UnfoldIcon}
                >
                  {t("sortBy")}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-52" align="end">
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={(value) => {
                    setSortBy(value);
                    mixpanel.trackViewReportFilters({
                      selectedType,
                      sortBy: value,
                    });
                  }}
                >
                  {sortByOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      {t(label)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <ReportCardWrapper count={transactionCount}>
            {(selectedType === "income" || selectedType === "both") && (
              <ReportCard
                amount={overview?.total_income ?? 0}
                description="totalIncome"
              />
            )}
            {(selectedType === "expense" || selectedType === "both") && (
              <ReportCard
                amount={overview?.total_expense ?? 0}
                description="totalExpense"
              />
            )}
            {selectedType === "both" && (
              <ReportCard
                amount={overview?.total ?? 0}
                description="netAmount"
              />
            )}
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
                    <TableHead>{t("date")}</TableHead>
                    <TableHead>{t("type")}</TableHead>
                    <TableHead>{t("category")}</TableHead>
                    <TableHead>{t("paymentMode")}</TableHead>
                    <TableHead>{t("amount")}</TableHead>
                    <TableHead>{t("notesSlashRemarks")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={6} />
                  ) : (
                    transactionData?.map((transaction) => (
                      <TransactionRow
                        key={transaction.idx}
                        party={party}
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
      </div>
    </>
  );
};

const TransactionRow = ({ transaction, paymentMethods, party }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const translatedTypeWithNo = useTranslatedTypeWithNumber()({
    type: transaction.type,
    number: transaction.number,
    manualNumber: transaction.manual_number,
  });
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
      <TableCell className="break-words max-w-48">
        {translatedTypeWithNo || TABLE_FALLBACK_TEXT}{" "}
      </TableCell>
      <TableCell className="max-w-44">
        {transaction?.category_title
          ? transaction.category_title
          : TABLE_FALLBACK_TEXT}
        {transaction?.party_name && !Boolean(party) && (
          <BodySm>{transaction.party_name}</BodySm>
        )}
      </TableCell>
      <TableCell>
        {transaction?.from_account_name ? (
          <TextHoverCard text={transaction.from_account_name} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
      <TableCell
        className={
          transaction?.type === "income"
            ? "text-primary"
            : transaction?.type === "expense"
              ? "text-error"
              : ""
        }
      >
        {currencyFormatter(transaction?.total_amount ?? 0)}
      </TableCell>
      <TableCell>
        {transaction?.note ? (
          <RemarkHoverCard remark={transaction.note} />
        ) : (
          TABLE_FALLBACK_TEXT
        )}
      </TableCell>
    </TransactionRowWrapper>
  );
};

const reportTransactionTypes = [
  { label: "both", value: "both" },
  { label: "income", value: "income" },
  { label: "expense", value: "expense" },
];

const sortByOptions = [
  {
    label: "latest",
    value: "-date",
  },
  {
    label: "oldest",
    value: "date",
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

export { IncomeExpenseTransactionSection };
