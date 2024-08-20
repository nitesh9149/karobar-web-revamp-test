import React, { useEffect, useMemo, useRef, useState } from "react";
import { PageActions, PageHeader } from "../ui/page";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { IconButton } from "../ui/icon-button";
import { ChevronDown, DownloadIcon, ExcelIcon, PrintIcon } from "../icons";
import { BridgeContextProvider } from "@/context/bridge-context";
import { RedirectLoader } from "../redirect-loader";
import { useUserStore } from "@/stores/user";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";
import { useBusinessStore } from "@/stores/business";
import { usePDF } from "@react-pdf/renderer";
import * as XLSX from "xlsx";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";

const REPORTS_PDF_PAGE_SIZE = 500;

const ReportSectionHeaders = ({
  title,
  filterObj,
  pdfProps,
  columnMap,
  fetchFn,
  querykeyFn,
  disabled,
  pdfComponent: PDFComponent = () => {},
}) => {
  const [downloadMode, setDownloadMode] = useState("");
  const [pdfReady, setPdfReady] = useState(false); // Track if PDF is ready
  const targetRef = useRef(null);
  const preferences = useUserStore((state) => state.preferences);
  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const quantityFormatter = useQuantityFormatter();
  const { business, invoiceSettings } = useBusinessStore((state) => ({
    business: state.business,
    invoiceSettings: state.settings.invoiceSettings,
  }));

  const {
    data: reportsData,
    isLoading: isReportsLoading,
    hasNextPage: hasReportNextPage,
    fetchNextPage: fetchReportNextPage,
    isFetchingNextPage: isFetchingNextReportPage,
  } = useInfiniteQuery({
    initialPageParam: 1,
    queryKey: querykeyFn({ ...filterObj, page_size: REPORTS_PDF_PAGE_SIZE }),
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: fetchFn({
      ...filterObj,
      page_size: REPORTS_PDF_PAGE_SIZE,
    }),
    enabled: downloadMode !== "",
    staleTime: Infinity,
    gcTime: 0,
  });

  const memoizedReports = useMemo(() => {
    return !hasReportNextPage && !isReportsLoading
      ? reportsData?.pages.flatMap((page) => page.results) ?? []
      : [];
  }, [reportsData?.pages, hasReportNextPage, isReportsLoading]);

  const memoizedFilterObj = useMemo(() => filterObj, [filterObj]);
  const memoizedPDFProps = useMemo(() => pdfProps, [pdfProps]);
  const memoizedColumnMap = useMemo(() => columnMap, [columnMap]);

  const [instance, updateInstance] = usePDF({
    document: (
      <BridgeContextProvider
        value={{
          preferences,
          business,
          invoiceSettings,
          numberToWordFormatter,
          currencyPositionFormatter,
          dateFormatter,
          quantityFormatter,
        }}
      >
        <PDFComponent
          reports={memoizedReports}
          filterObj={memoizedFilterObj}
          pdfProps={memoizedPDFProps}
        />
      </BridgeContextProvider>
    ),
  });

  // Reset pdfReady when filterObj changes
  useEffect(() => {
    setPdfReady(false);
  }, [memoizedFilterObj]);

  // Fetch data only when downloadMode changes
  useEffect(() => {
    if (
      downloadMode &&
      !pdfReady &&
      !isFetchingNextReportPage &&
      hasReportNextPage
    ) {
      fetchReportNextPage();
    }
  }, [
    downloadMode,
    fetchReportNextPage,
    pdfReady,
    hasReportNextPage,
    isFetchingNextReportPage,
  ]);

  // Update PDF instance and set pdfReady flag when data is fetched
  useEffect(() => {
    if (
      !isReportsLoading &&
      !isFetchingNextReportPage &&
      !hasReportNextPage &&
      memoizedReports.length > 0
    ) {
      updateInstance(
        <BridgeContextProvider
          value={{
            preferences,
            business,
            invoiceSettings,
            numberToWordFormatter,
            currencyPositionFormatter,
            dateFormatter,
            quantityFormatter,
          }}
        >
          <PDFComponent
            reports={memoizedReports}
            filterObj={memoizedFilterObj}
            pdfProps={memoizedPDFProps}
          />
        </BridgeContextProvider>
      );
      setPdfReady(true); // Mark PDF as ready after updating instance
    }
  }, [
    memoizedReports,
    isReportsLoading,
    isFetchingNextReportPage,
    hasReportNextPage,
    updateInstance,
  ]);

  // Handle download and print modes
  useEffect(() => {
    if (pdfReady && downloadMode) {
      if (downloadMode === "download" && instance.url) {
        const link = document.createElement("a");
        link.href = instance.url;
        link.setAttribute("download", `${title} Report.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setDownloadMode(""); // Reset download mode after download
      } else if (downloadMode === "print" && instance.url) {
        const iframe = targetRef.current;
        iframe.src = instance.url;
        iframe.onload = () => {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
          setDownloadMode(""); // Reset download mode after print
        };
        iframe.contentWindow.onafterprint = () => {
          setDownloadMode("");
        };
      } else if (downloadMode === "excel") {
        const columns = memoizedColumnMap.map((column) => column.column);
        const transformedReports = memoizedReports?.map((report) => {
          const transformedReport = {};
          memoizedColumnMap.forEach((column) => {
            transformedReport[column.column] = column.accessor(report);
          });
          return transformedReport;
        });
        const worksheet = XLSX.utils.json_to_sheet(transformedReports, {
          header: columns,
        });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        XLSX.writeFile(workbook, `${title} Report.xlsx`);
        setDownloadMode(null);
      }
    }
  }, [
    instance.url,
    instance.loading,
    downloadMode,
    pdfReady,
    memoizedColumnMap,
    title,
    memoizedReports,
  ]);

  return (
    <>
      <iframe ref={targetRef} className="hidden" />
      {(isReportsLoading || isFetchingNextReportPage) && (
        <RedirectLoader>Preparing PDF. Please Wait...</RedirectLoader>
      )}
      <div className="flex flex-col md:flex-row jsutify-start md:items-center gap-2">
        <PageHeader back title={title} />
        <PageActions>
          <Button
            iconStart={PrintIcon}
            size="2"
            intent="outline"
            className="disabled:border-0"
            onClick={() => setDownloadMode("print")}
            disabled={disabled}
          >
            Print PDF
          </Button>
          <div className="flex">
            <Button
              iconStart={DownloadIcon}
              size="2"
              className="rounded-r-none"
              onClick={() => setDownloadMode("download")}
              disabled={disabled}
            >
              Download PDF
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  size="2"
                  label="View PDF Options"
                  className="rounded-l-none bg-fill-primary-hover disabled:bg-surface-disabled"
                  disabled={disabled}
                >
                  <ChevronDown />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setDownloadMode("excel")}>
                  <DropdownMenuIcon>
                    <ExcelIcon />
                  </DropdownMenuIcon>
                  Download Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </PageActions>
      </div>
    </>
  );
};

export { ReportSectionHeaders };
