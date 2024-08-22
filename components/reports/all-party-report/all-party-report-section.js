"use client";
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
import { NotFoundSection } from "../not-found-section";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { ReportSectionHeaders } from "../report-section-headers";
import { TextHoverCard } from "@/components/hover-cards";
import { DateRangeFilter } from "@/components/date-range-filter";
import { format } from "date-fns";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  partyKeys,
  useInfinitePartiesList,
} from "@/features/parties/queries-mutations";
import { getPartiesList } from "@/features/parties/services";
import { AllPartyPdf } from "./all-party-pdf";
import { useReportsAllPartyOverview } from "@/features/reports/queries-mutations";

const STOCK_QUANTITY_COLUMN_MAP = [
  { column: "Party Name", accessor: (value) => value?.name },
  {
    column: "Contact",
    accessor: () => value?.phone_number,
  },
  {
    column: "Receivable",
    accessor: (value) => value?.balance > 0 && value.balance,
  },
  {
    column: "Payable",
    accessor: (value) => value?.balance < 0 && value.balance,
  },
];

const ALlPartyReportSection = () => {
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const [search, setSearch] = useState("");
  const [dueType, setDueType] = useState("all");
  const [partyType, setPartyType] = useState("all");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });

  const debouncedSearch = useDebounce(search);

  const filterObj = {
    search: debouncedSearch,
    page_size: 10,
    party_type: partyType === "all" ? null : partyType,
    amount_type: dueType === "all" ? null : dueType,
    start_date: selectedDate?.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate?.to
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfinitePartiesList({
      params: { ...filterObj },
    });

  const { data: overview } = useReportsAllPartyOverview({ ...filterObj });
  const partiesCount = data?.pages?.[0]?.count ?? 0;
  const partiesData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: partiesData?.length,
      totalDbRowCount: partiesCount,
    });

  return (
    <div className="h-full pb-6">
      <div className="space-y-4">
        <ReportSectionHeaders
          title="All Party Report"
          filterObj={filterObj}
          disabled={isLoading || partiesCount < 1}
          pdfProps={{
            totalEntries: partiesCount,
            fromDate: selectedDate?.from,
            toDate: selectedDate?.to,
          }}
          columnMap={STOCK_QUANTITY_COLUMN_MAP}
          fetchFn={getPartiesList}
          querykeyFn={partyKeys.infiniteList}
          pdfComponent={AllPartyPdf}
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
          <Select value={partyType} onValueChange={setPartyType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="All Party" />
            </SelectTrigger>
            <SelectContent>
              <SelectItemWithItemText value="all">
                All Party
              </SelectItemWithItemText>
              {partyTypes.map((partyType) => (
                <SelectItemWithItemText
                  key={partyType.value}
                  value={partyType.value}
                >
                  {partyType.label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <Select value={dueType} onValueChange={setDueType}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="Due Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItemWithItemText value="all">
                All Due Types
              </SelectItemWithItemText>
              {partyAmountTypes.map((amountType) => (
                <SelectItemWithItemText
                  key={amountType.value}
                  value={amountType.value}
                >
                  {amountType.label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        {!isLoading && partiesCount < 1 ? (
          <NotFoundSection title="No Parties Found" />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[400px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Party Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Receivable</TableHead>
                <TableHead>Payable</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={4} />
              ) : (
                partiesData?.map(({ idx, name, phone_number, balance }) => (
                  <TableRow key={idx}>
                    <TableCell>
                      {name ? (
                        <TextHoverCard text={name} />
                      ) : (
                        TABLE_FALLBACK_TEXT
                      )}
                    </TableCell>
                    <TableCell>{phone_number || TABLE_FALLBACK_TEXT}</TableCell>
                    <TableCell>
                      {Number(balance) > 0
                        ? currencyPositionFormatter(balance ?? 0)
                        : TABLE_FALLBACK_TEXT}
                    </TableCell>
                    <TableCell>
                      {Number(balance) < 0
                        ? currencyPositionFormatter(Math.abs(balance ?? 0))
                        : TABLE_FALLBACK_TEXT}
                    </TableCell>
                  </TableRow>
                ))
              )}
              {isFetchingNextPage && <TableSkeleton row={10} col={4} />}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
};

const partyTypes = [
  {
    label: "Customer",
    value: "customer",
  },
  {
    label: "Supplier",
    value: "supplier",
  },
];

const partyAmountTypes = [
  {
    label: "To Recieve",
    value: "receivable",
  },
  {
    label: "To Give",
    value: "payable",
  },
  {
    label: "Settled",
    value: "settled",
  },
];

export { ALlPartyReportSection };
