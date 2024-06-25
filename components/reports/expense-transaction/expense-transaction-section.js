"use client";
import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useEffect, useRef, useState } from "react";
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
import { ReportSectionHeaders } from "../report-section-headers";
import { NotFoundSection } from "../not-found-section";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import RemarkHoverCard from "@/components/remark-hover-card";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { format, formatDate } from "date-fns";
import {
  ReportInfo,
  ReportInfoTitle,
  ReportInfoWrapper,
  ReportPDFWrapper,
  ReportTable,
  ReportTableBody,
  ReportTableCell,
  ReportTableHead,
  ReportTableHeader,
  ReportTableInfo,
  ReportTableRow,
} from "../report-pdf";
import { usePDF } from "react-to-pdf";
import { useReactToPrint } from "react-to-print";
import { utils, writeFile } from "xlsx";
import {
  useAllIncomeExpenseCategories,
  useIncomeExpenseTransactions,
} from "@/query-mutations/income-expense";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";

const ExpenseTransactionSection = ({ type = "income" }) => {
  const typeTitle = type === "income" ? "Income" : "Expense";

  const { toPDF, targetRef } = usePDF({ filename: `${type}-transactions.pdf` });
  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
    onBeforeGetContent: () => {
      return new Promise((resolve) => {
        const content = targetRef.current;
        content.style.display = "block";
        resolve();
      });
    },
    onAfterPrint: () => {
      const content = targetRef.current;
      content.style.display = "none";
    },
  });

  const tableRef = useRef();

  const [downloadMode, setDownloadMode] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const { data: categories } = useAllIncomeExpenseCategories({ type });

  useEffect(() => {
    setDownloadMode("");
  }, [type, search, category, selectedDate]);

  const filterObj = {
    type: "party-opening-balance",
    search,
    page_size: 20,
    start_date: selectedDate.from
      ? format(new Date(selectedDate.from), "yyyy-MM-dd")
      : null,
    end_date: selectedDate.from
      ? format(new Date(selectedDate.to), "yyyy-MM-dd")
      : null,
    category: category?.idx === "" ? null : category.idx,
  };

  const {
    data,
    isLoading,
    isFetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useIncomeExpenseTransactions({
    params: { ...filterObj },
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

  const {
    data: reportsData,
    isLoading: isReportsLoading,
    hasNextPage: hasReportNextPage,
    fetchNextPage: fetchReportNextPage,
    isFetchingNextPage: isFetchingNextReportPage,
  } = useIncomeExpenseTransactions({
    options: { enabled: !!downloadMode },
    params: {
      ...filterObj,
      page_size: 500,
    },
  });

  // useEffect(() => {
  //   if (!isFetchingNextReportPage && hasReportNextPage) {
  //     fetchReportNextPage();
  //   } else if (!hasReportNextPage && !isFetchingNextReportPage) {
  //     if (downloadMode === "excel") {
  //       const table = tableRef.current;
  //       const wb = utils.table_to_book(table);
  //       writeFile(wb, `${type}-transactions.xlsx`);
  //     } else if (downloadMode === "pdf") {
  //       const container = targetRef.current;
  //       if (container) {
  //         const originalStyle = container.style.cssText;
  //         container.style.display = "block";
  //         toPDF();
  //         container.style.cssText = originalStyle;
  //       }
  //     } else if (downloadMode === "print") {
  //       handlePrint();
  //     }
  //   }
  // }, [
  //   reportsData,
  //   hasReportNextPage,
  //   isFetchingNextReportPage,
  //   fetchNextPage,
  //   downloadMode,
  //   type,
  //   toPDF,
  //   handlePrint,
  //   targetRef,
  // ]);

  let totalAmount = parseInt(
    data?.results?.reduce((acc, item) => acc + (item?.total_amount ?? 0), 0) ??
      0
  );

  // const reports = reportsData?.pages.flatMap((page) => page.results);
  // console.log("reports", reportsData);
  const reports = [];

  return (
    <div className="h-full pb-6">
      {hasNextPage && <button onClick={fetchNextPage}>Next</button>}
      <div className="space-y-4 h-full">
        <ReportSectionHeaders
          isLoading={isFetchingNextPage || isLoading || isReportsLoading}
          handlePrint={() => setDownloadMode("print")}
          handleExcel={() => setDownloadMode("excel")}
          toPDF={() => setDownloadMode("pdf")}
          title={`${typeTitle} Transaction`}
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
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger intent="outline">
              <SelectValue placeholder="All Category">
                {category?.name}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItemWithItemText value={{ name: "All Category", idx: "" }}>
                All Category
              </SelectItemWithItemText>
              {categories?.map(({ name, idx }) => (
                <SelectItemWithItemText key={idx} value={{ name, idx }}>
                  {name}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />
        </div>
        <ReportCardWrapper>
          <ReportCard amount={totalAmount ?? 0} description="Total Amount" />
        </ReportCardWrapper>
        <div>
          {!isLoading && transactionCount < 1 ? (
            <NotFoundSection />
          ) : (
            <Table
              ref={tableContainerRef}
              containerClassName="max-h-[450px] overflow-y-auto"
              onTableContainerScroll={fetchMoreOnBottomReached}
            >
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Notes/Remarks</TableHead>
                  <TableHead>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton cell={4} />
                ) : (
                  transactionData?.map(
                    ({ idx, date, category_name, note, total_amount }) => (
                      <TableRow key={idx}>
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
                          {category_name || TABLE_FALLBACK_TEXT}
                        </TableCell>
                        <TableCell>
                          <RemarkHoverCard
                            remark={note || TABLE_FALLBACK_TEXT}
                          />
                        </TableCell>
                        <TableCell>
                          {total_amount
                            ? `Rs. ${total_amount}`
                            : TABLE_FALLBACK_TEXT}
                        </TableCell>
                      </TableRow>
                    )
                  )
                )}
                {isFetchingNextPage && <TableSkeleton row={10} col={6} />}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
      <TransactionReportSection />
    </div>
  );
};

const TransactionReportSection = ({
  category,
  selectedDate,
  typeTitle,
  reports,
}) => {
  return (
    <ReportPDFWrapper
      ref={targetRef}
      infoSection={
        <ReportInfoWrapper>
          <div className="space-y-2">
            <ReportInfoTitle>{typeTitle} Transactions</ReportInfoTitle>
            <ReportInfo label="From" value={selectedDate.from} />
            <ReportInfo label="To" value={selectedDate.to} />
          </div>
          <div className="space-y-2">
            <ReportInfo label="Category" type="filter" value={category?.name} />
            <ReportInfo
              label="Total Amount"
              type="total"
              value={`Rs. ${totalAmount}`}
            />
          </div>
        </ReportInfoWrapper>
      }
    >
      <>
        <ReportInfoWrapper className="pb-3">
          <ReportTableInfo label="Total Entries:" value={data?.count ?? 0} />
          <ReportTableInfo label="Report Generated on" value={new Date()} />
        </ReportInfoWrapper>
        <ReportTable ref={tableRef}>
          <ReportTableHeader>
            <tr>
              <ReportTableHead>Index</ReportTableHead>
              <ReportTableHead>Date</ReportTableHead>
              <ReportTableHead>Category</ReportTableHead>
              <ReportTableHead>Notes/Remarks</ReportTableHead>
              <ReportTableHead>Amount</ReportTableHead>
            </tr>
          </ReportTableHeader>
          <ReportTableBody>
            {reports &&
              reports?.map(
                ({ idx, note, date, type_name, total_amount }, i) => (
                  <ReportTableRow key={idx}>
                    <ReportTableCell>{i + 1}</ReportTableCell>
                    <ReportTableCell>
                      {date
                        ? formatDate(date, "MMM dd, yyyy")
                        : TABLE_FALLBACK_TEXT}
                    </ReportTableCell>
                    <ReportTableCell>
                      {type_name || TABLE_FALLBACK_TEXT}
                    </ReportTableCell>
                    <ReportTableCell>
                      {note || TABLE_FALLBACK_TEXT}
                    </ReportTableCell>
                    <ReportTableCell>
                      {total_amount
                        ? `Rs. ${total_amount}`
                        : TABLE_FALLBACK_TEXT}
                    </ReportTableCell>
                  </ReportTableRow>
                )
              )}
          </ReportTableBody>
        </ReportTable>
      </>
    </ReportPDFWrapper>
  );
};

export { ExpenseTransactionSection };
