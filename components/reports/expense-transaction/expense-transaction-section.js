"use client";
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
} from "@/query-mutations/income-expense";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { RedirectLoader } from "@/components/redirect-loader";

const ExpenseTransactionSection = ({ type = "income" }) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const { data: categories } = useAllIncomeExpenseCategories({ type });

  const filterObj = {
    type: "payment-in",
    search,
    page_size: 10,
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

  return (
    <>
      <div className="h-full pb-6">
        <div className="space-y-4 h-full">
          <HeaderSection
            type={type}
            filterObj={filterObj}
            isLoading={isLoading}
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
                            {total_amount
                              ? `Rs. ${total_amount}`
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

const HeaderSection = ({ type, isLoading, filterObj }) => {
  const [downloadMode, setDownloadMode] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const targetRef = useRef();
  const promiseResolveRef = useRef(null);

  // We watch for the state to change here, and for the Promise resolve to be available
  useEffect(() => {
    if (isPrinting && promiseResolveRef.current) {
      // Resolves the Promise, letting `react-to-print` know that the DOM updates are completed
      promiseResolveRef.current();
    }
  }, [isPrinting]);

  const {
    data: reportsData,
    isLoading: isReportsLoading,
    hasNextPage: hasReportNextPage,
    fetchNextPage: fetchReportNextPage,
    isFetchingNextPage: isFetchingNextReportPage,
  } = useIncomeExpenseTransactions({
    options: { enabled: !!downloadMode, staleTime: Infinity },
    params: {
      ...filterObj,
      page_size: 500,
    },
  });

  const reports = useMemo(() => {
    return !hasReportNextPage && !isReportsLoading
      ? reportsData?.pages.flatMap((page) => page.results) ?? []
      : [];
  }, [reportsData?.pages, hasReportNextPage, isReportsLoading]);

  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
    onBeforeGetContent: () => {
      return new Promise((resolve) => {
        promiseResolveRef.current = resolve;
        setIsPrinting(true);
      });
    },
    onAfterPrint: () => {
      // Reset the Promise resolve so we can print again
      promiseResolveRef.current = null;
      setIsPrinting(false);
      setDownloadMode("");
    },
  });

  const handleDownload = useReactToPrint({
    content: () => targetRef.current,
    onBeforeGetContent: () => {
      return new Promise((resolve) => {
        promiseResolveRef.current = resolve;
        setIsPrinting(true);
      });
    },
    onAfterPrint: () => {
      // Reset the Promise resolve so we can print again
      promiseResolveRef.current = null;
      setIsPrinting(false);
      setDownloadMode("");
    },
    print: async (printIframe) => {
      const document = printIframe.contentDocument;
      const canvas = await html2canvas(document.body);
      const imageData = canvas.toDataURL("image/png");
      const pdf = new jsPDF();

      // Add the image to the PDF
      const imgProps = pdf.getImageProperties(imageData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      console.log("downloading");

      pdf.addImage(imageData, "PNG", 0, 0, pdfWidth, pdfHeight);

      // Save the PDF
      pdf.save("document.pdf");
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
        XLSX.writeFile(workbook, `${type}-transaction.xlsx`);
        setDownloadMode("");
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
    handleDownload,
    handlePrint,
    isReportsLoading,
  ]);

  return (
    <>
      <div style={{ display: "none" }}>
        <div ref={targetRef}>
          <TransactionReportSection reports={reports} />
        </div>
      </div>
      {(isReportsLoading ||
        isFetchingNextReportPage ||
        hasReportNextPage ||
        isPrinting) && (
        <RedirectLoader>Prepating PDF. Please Wait...</RedirectLoader>
      )}

      <ReportSectionHeaders
        handlePrint={() => setDownloadMode("print")}
        handleExcel={() => setDownloadMode("excel")}
        handleDownload={() => setDownloadMode("download")}
        title={`${type === "income" ? "Income" : "Expense"} Transaction`}
      />
    </>
  );
};

const TransactionReportSection = memo(({ reports, totalAmount = 10 }) => {
  return (
    <ReportPDFWrapper
      infoSection={
        <ReportInfoWrapper>
          <div className="space-y-2">
            <ReportInfoTitle> Transactions</ReportInfoTitle>
            {/* <ReportInfo label="From" value={selectedDate.from} />
            <ReportInfo label="To" value={selectedDate.to} /> */}
          </div>
          <div className="space-y-2">
            <ReportInfo label="Category" type="filter" value="category" />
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
          <ReportTableInfo label="Total Entries:" value={0} />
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
                ({ idx, note, date, type_name, total_amount }, i) => (
                  <ReportTableRow key={idx}>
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
});
TransactionReportSection.displayName = "TransactionReportSection";

export { ExpenseTransactionSection };
