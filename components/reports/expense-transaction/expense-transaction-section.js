import { SearchInput } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { memo, useEffect, useMemo, useRef, useState } from "react";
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
import { useReactToPrint } from "react-to-print";
import * as XLSX from "xlsx";
import {
  useAllIncomeExpenseCategories,
  useIncomeExpenseTransactions,
  useIncomeExpenseTransactionsOverview,
} from "@/query-mutations/income-expense";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { RedirectLoader } from "@/components/redirect-loader";
import { keepPreviousData } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const ExpenseTransactionSection = ({ type = "income" }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });

  const debouncedSearch = useDebounce(search);

  const { data: categories } = useAllIncomeExpenseCategories({ type });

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
    category: category?.idx === "" ? null : category.idx,
  };

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useIncomeExpenseTransactions({
      params: { ...filterObj },
      options: {
        placeholderData: keepPreviousData,
      },
    });

  const { data: overview } = useIncomeExpenseTransactionsOverview({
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

  return (
    <>
      <div className="h-full mb-6">
        <div className="space-y-4 h-full">
          <HeaderSection
            type={type}
            filterObj={filterObj}
            isLoading={isLoading}
            categoryName={category?.name || "All Category"}
            totalAmount={overview?.total ?? 0}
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
                <SelectItemWithItemText
                  value={{ name: "All Category", idx: "" }}
                >
                  All Category
                </SelectItemWithItemText>
                {categories?.map(({ name, idx }) => (
                  <SelectItemWithItemText key={idx} value={{ name, idx }}>
                    {name}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
            <DateRangeFilter
              selected={selectedDate}
              onSelect={setSelectedDate}
            />
          </div>
          <ReportCardWrapper>
            <ReportCard
              amount={overview?.total ?? 0}
              description="Total Amount"
            />
          </ReportCardWrapper>
          <div>
            {!isLoading && transactionCount < 1 ? (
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
                    <TableHead>Category</TableHead>
                    <TableHead>Notes/Remarks</TableHead>
                    <TableHead>Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableSkeleton col={4} />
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
                            {currencyFormatter(total_amount ?? 0)}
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

const HeaderSection = ({ type, filterObj, categoryName, totalAmount }) => {
  const targetRef = useRef();
  const [downloadMode, setDownloadMode] = useState(null);

  const {
    data: reportsData,
    isLoading: isReportsLoading,
    hasNextPage: hasReportNextPage,
    fetchNextPage: fetchReportNextPage,
    isFetchingNextPage: isFetchingNextReportPage,
  } = useIncomeExpenseTransactions({
    options: { enabled: !!downloadMode, staleTime: Infinity, gcTime: 0 },
    params: {
      ...filterObj,
      page_size: 1000,
    },
  });

  const reports = useMemo(() => {
    return !hasReportNextPage && !isReportsLoading
      ? reportsData?.pages.flatMap((page) => page.results) ?? []
      : [];
  }, [reportsData?.pages, hasReportNextPage, isReportsLoading]);

  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
    onAfterPrint: () => {
      setDownloadMode(null);
    },
  });

  const handleDownload = useReactToPrint({
    content: () => targetRef.current,
    onAfterPrint: () => {
      setDownloadMode(null);
    },
    print: async (printIframe) => {
      const document = printIframe.contentDocument;
      const canvas = await html2canvas(document.body, { scale: 2 }); // Increase scale for better quality
      const imageData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imageData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${type}-transactions-report.pdf`);
    },
  });

  useEffect(() => {
    if (!isFetchingNextReportPage && hasReportNextPage) {
      fetchReportNextPage();
    } else if (!hasReportNextPage && !isReportsLoading) {
      if (downloadMode === "excel") {
        const columns = ["Date", "Category", "Notes/Remarks", "Amount"];
        const transformedReports = reports?.map((report) => {
          return {
            Date: report.date,
            Category: report.category_name,
            "Notes/Remarks": report.note,
            Amount: report.total_amount,
          };
        });
        const worksheet = XLSX.utils.json_to_sheet(transformedReports, {
          header: columns,
        });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        XLSX.writeFile(workbook, `${type}-transactions-report.xlsx`);
        setDownloadMode(null);
      } else if (downloadMode === "print") {
        handlePrint();
      } else if (downloadMode === "download") {
        handleDownload();
      }
    }
  }, [
    reports,
    type,
    isFetchingNextReportPage,
    hasReportNextPage,
    fetchReportNextPage,
    downloadMode,
    isReportsLoading,
  ]);

  console.log("repos", reports);

  return (
    <>
      {reports?.length > 0 && (
        <div style={{ display: "none" }}>
          <div ref={targetRef}>
            <TransactionReportSection
              reports={reports}
              fromDate={filterObj.start_date}
              toDate={filterObj.end_date}
              type={type}
              categoryName={categoryName}
              totalAmount={totalAmount}
            />
          </div>
        </div>
      )}
      {downloadMode && (
        <RedirectLoader>Preparing PDF. Please Wait...</RedirectLoader>
      )}
      <ReportSectionHeaders
        handlePrint={() => setDownloadMode("print")}
        handleExcel={() => setDownloadMode("excel")}
        handleDownload={() => setDownloadMode("download")}
        title={`${type === "income" ? "Income" : "Expense"} Transaction`}
        disabled={!reports.length}
      />
    </>
  );
};

const TransactionReportSection = memo(
  ({ reports, fromDate, toDate, type, categoryName, totalAmount }) => {
    const currencyFormatter = useCurrencyPositionFormatter();
    return (
      <ReportPDFWrapper
        infoSection={
          <ReportInfoWrapper title={`${type} report`}>
            <div className="space-y-2">
              <ReportInfo
                label="From"
                value={
                  fromDate ? format(new Date(fromDate), "MMM dd, yyyy") : null
                }
              />
              <ReportInfo
                label="To"
                value={toDate ? format(new Date(toDate), "MMM dd, yyyy") : null}
              />
            </div>
            <div className="space-y-2">
              <ReportInfo label="Category" type="filter" value={categoryName} />
              <ReportInfo
                label="Total Amount"
                type="total"
                value={currencyFormatter(totalAmount)}
              />
            </div>
          </ReportInfoWrapper>
        }
      >
        <>
          <ReportInfoWrapper className="pb-3">
            <ReportTableInfo
              label="Total Entries:"
              value={reports?.length ?? 0}
            />
            <ReportTableInfo label="Report Generated on" value={new Date()} />
          </ReportInfoWrapper>
          <ReportTable>
            <ReportTableHeader>
              <tr>
                <ReportTableHead>Date</ReportTableHead>
                <ReportTableHead>Category</ReportTableHead>
                <ReportTableHead>Notes/Remarks</ReportTableHead>
                <ReportTableHead>Amount</ReportTableHead>
              </tr>
            </ReportTableHeader>
            <ReportTableBody>
              {reports &&
                reports?.map(
                  ({ idx, note, date, category_name, total_amount }) => {
                    return (
                      <ReportTableRow key={idx}>
                        <ReportTableCell>
                          {date
                            ? formatDate(date, "MMM dd, yyyy")
                            : TABLE_FALLBACK_TEXT}
                        </ReportTableCell>
                        <ReportTableCell>
                          {category_name || TABLE_FALLBACK_TEXT}
                        </ReportTableCell>
                        <ReportTableCell>
                          {note || TABLE_FALLBACK_TEXT}
                        </ReportTableCell>
                        <ReportTableCell>
                          {currencyFormatter(total_amount ?? 0)}
                        </ReportTableCell>
                      </ReportTableRow>
                    );
                  }
                )}
            </ReportTableBody>
          </ReportTable>
        </>
      </ReportPDFWrapper>
    );
  }
);

TransactionReportSection.displayName = "TransactionReportSection";

export { ExpenseTransactionSection };
