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
import { format } from "date-fns";
import { areDatesEqual, roundOffQuantity } from "@/utils";
import NepaliDate from "nepali-date-converter";
import mixpanel from "@/lib/mixpanel";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/next-i18next";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { useLanguage } from "@/hooks/use-language";
import { useUserCountry } from "@/hooks/use-user-country";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import { useDecimalPlaceFormatter } from "@/hooks/use-decimal-place-formatter";

const REPORTS_PDF_PAGE_SIZE = 500;

// Most reports filter on plain start_date/end_date, but some (e.g. the staff
// report) key the range by action instead — created_* or updated_*.
const getFilterRangeDates = (filterObj) => ({
  fromDate:
    filterObj?.start_date ??
    filterObj?.created_start_date ??
    filterObj?.updated_start_date,
  toDate:
    filterObj?.end_date ??
    filterObj?.created_end_date ??
    filterObj?.updated_end_date,
});

const getReportTitle = ({ title, fromDate, toDate, calendarType }) => {
  const areDateValuesEqual = areDatesEqual(fromDate, toDate);
  const formattedFromDate = fromDate
    ? calendarType === "BS"
      ? NepaliDate.fromAD(new Date(fromDate)).format("YYYY-MM-DD")
      : format(fromDate, "yyyy-MM-dd")
    : null;
  const formattedToDate = toDate
    ? calendarType === "BS"
      ? NepaliDate.fromAD(new Date(toDate)).format("YYYY-MM-DD")
      : format(toDate, "yyyy-MM-dd")
    : null;
  if (formattedFromDate && formattedToDate) {
    return areDateValuesEqual
      ? `${title}_${formattedFromDate}`
      : `${title}_${formattedFromDate}_TO_${formattedToDate}`;
  }
  if (formattedFromDate || formattedToDate) {
    return `${title}_${formattedFromDate || formattedToDate}`;
  }
  return title;
};

const ReportSectionHeaders = ({
  count = 0,
  type,
  title,
  filterObj,
  pdfProps,
  columnMap,
  fetchFn,
  querykeyFn,
  disabled,
  fileName = "",
  pdfComponent: PDFComponent = () => {},
  excelSummary,
  showColumnTotals = false,
}) => {
  const targetRef = useRef(null);
  const { t } = useTranslation();
  const country = useUserCountry();
  const [selectedLanguage] = useLanguage();
  const [pdfReady, setPdfReady] = useState(false); // Track if PDF is ready
  const [downloadMode, setDownloadMode] = useState("");
  const dateFormatter = useDateFormatter();
  const quantityFormatter = useQuantityFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();
  const preferences = useUserStore((state) => state.preferences);
  const { business, invoiceSettings, partyCategory } = useBusinessStore(
    (state) => ({
      business: state.business,
      invoiceSettings: state.settings.invoiceSettings,
      partyCategory: state.settings.partySettings.partyCategory,
    }),
  );

  const { toast } = useToast();

  const allowHeaderAction = count <= 3000;

  const {
    data: reportsData,
    isLoading: isReportsLoading,
    hasNextPage: hasReportNextPage,
    fetchNextPage: fetchReportNextPage,
    isFetching: isFetchingReports,
    isFetchingNextPage: isFetchingNextReportPage,
  } = useInfiniteQuery({
    initialPageParam: 1,
    queryKey: querykeyFn({ ...filterObj, page_size: REPORTS_PDF_PAGE_SIZE }),
    getNextPageParam(lastPage, allPages) {
      const hasPreviousTotal = Boolean(lastPage?.previous_total);

      if (hasPreviousTotal) {
        return lastPage.next
          ? {
              page: allPages.length + 1,
              previous_total: lastPage?.previous_total,
            }
          : undefined;
      }

      return lastPage.next ? allPages.length + 1 : undefined;
    },
    queryFn: fetchFn({
      ...filterObj,
      page_size: REPORTS_PDF_PAGE_SIZE,
    }),
    enabled: downloadMode !== "",
    gcTime: 0,
  });

  const translateTypeWithNumber = useTranslatedTypeWithNumber();

  const memoizedReports = useMemo(() => {
    return !hasReportNextPage && !isReportsLoading && !isFetchingReports
      ? (reportsData?.pages.flatMap((page) => page.results) ?? [])
      : [];
  }, [
    hasReportNextPage,
    isReportsLoading,
    isFetchingReports,
    reportsData?.pages,
  ]);

  const memoizedFilterObj = useMemo(() => filterObj, [filterObj]);
  const memoizedPDFProps = useMemo(() => pdfProps, [pdfProps]);
  const memoizedColumnMap = useMemo(() => columnMap, [columnMap]);
  const memoizedExcelSummary = useMemo(() => excelSummary, [excelSummary]);

  const pdfRenderKey = useRef(0);

  const [instance, updateInstance] = usePDF({
    document: (
      <BridgeContextProvider
        value={{
          t,
          country,
          business,
          preferences,
          selectedLanguage,
          invoiceSettings,
          translateTypeWithNumber,
          numberToWordFormatter,
          currencyPositionFormatter,
          dateFormatter,
          quantityFormatter,
          numberFormatter,
          decimalFormatter,
        }}
      >
        <PDFComponent
          reports={memoizedReports}
          filterObj={memoizedFilterObj}
          pdfProps={memoizedPDFProps}
          partyCategory={partyCategory}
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
      (downloadMode === "print" || downloadMode === "download") &&
      memoizedReports.length > 0
    ) {
      pdfRenderKey.current += 1;
      updateInstance(
        <BridgeContextProvider
          key={pdfRenderKey.current}
          value={{
            t,
            country,
            translateTypeWithNumber,
            preferences,
            selectedLanguage,
            business,
            invoiceSettings,
            numberToWordFormatter,
            currencyPositionFormatter,
            dateFormatter,
            quantityFormatter,
            numberFormatter,
            decimalFormatter,
          }}
        >
          <PDFComponent
            reports={memoizedReports}
            filterObj={memoizedFilterObj}
            pdfProps={memoizedPDFProps}
            partyCategory={partyCategory}
          />
        </BridgeContextProvider>,
      );
      setPdfReady(true); // Mark PDF as ready after updating instance
    }
  }, [
    t,
    country,
    selectedLanguage,
    memoizedReports,
    downloadMode,
    isReportsLoading,
    isFetchingNextReportPage,
    hasReportNextPage,
    updateInstance,
    preferences,
    business,
    invoiceSettings,
    numberToWordFormatter,
    currencyPositionFormatter,
    dateFormatter,
    quantityFormatter,
    memoizedFilterObj,
    memoizedPDFProps,
    partyCategory,
    translateTypeWithNumber,
    decimalFormatter,
    numberFormatter,
  ]);

  // Handle download and print modes
  useEffect(() => {
    if (
      ((pdfReady && downloadMode && !instance.loading) ||
        downloadMode === "excel") &&
      !isFetchingNextReportPage &&
      !hasReportNextPage &&
      !isFetchingReports &&
      memoizedReports?.length > 0
    ) {
      if (downloadMode === "download" && instance.url) {
        const link = document.createElement("a");
        link.href = instance.url;
        link.setAttribute(
          "download",
          `${getReportTitle({
            title: fileName ? fileName : t(title),
            ...getFilterRangeDates(memoizedFilterObj),
            calendarType: preferences?.calendarType,
          })}.pdf`,
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (downloadMode === "print" && instance.url) {
        const iframe = targetRef.current;
        iframe.src = instance.url;
        iframe.onload = () => {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
        };
      } else if (downloadMode === "excel") {
        const translatedColumnMap = memoizedColumnMap.map((columnMap) => ({
          ...columnMap,
          column: t(columnMap.column),
        }));

        const columns = translatedColumnMap.map((column) => column.column);

        const transformedReports = memoizedReports.map((report) => {
          const transformedReport = {};

          translatedColumnMap.forEach((column) => {
            const accessedValue = column.accessor(report);
            const formattedValue =
              column.type === "quantity"
                ? roundOffQuantity(accessedValue ?? 0)
                : column.type === "amount"
                  ? Number(accessedValue)
                  : column.type === "date"
                    ? preferences?.calendarType === "BS"
                      ? NepaliDate.fromAD(new Date(accessedValue)).format(
                          "DD/MM/YYYY",
                        )
                      : new Date(accessedValue)
                    : accessedValue;
            transformedReport[column.column] = formattedValue;
          });
          return transformedReport;
        });

        if (showColumnTotals && transformedReports.length) {
          const totalRow = {};
          translatedColumnMap.forEach((column, index) => {
            if (index === 0) {
              totalRow[column.column] = t("total");
            } else if (column.type === "amount" || column.type === "quantity") {
              const columnTotal = memoizedReports.reduce(
                (sum, report) => sum + Number(column.accessor(report) ?? 0),
                0,
              );
              totalRow[column.column] =
                column.type === "quantity"
                  ? roundOffQuantity(columnTotal)
                  : columnTotal;
            } else {
              totalRow[column.column] = "";
            }
          });
          transformedReports.push(totalRow);
        }

        let worksheet;
        if (memoizedExcelSummary?.length) {
          // Prepend label/value summary rows, then a blank row, then the table.
          const summaryRows = memoizedExcelSummary.map(({ label, value }) => [
            t(label),
            value,
          ]);
          worksheet = XLSX.utils.aoa_to_sheet([...summaryRows, []]);
          XLSX.utils.sheet_add_json(worksheet, transformedReports, {
            raw: false,
            header: columns,
            dateNF: 'dd"/"mm"/"yyyy',
            origin: -1,
          });
        } else {
          worksheet = XLSX.utils.json_to_sheet(transformedReports, {
            raw: false,
            header: columns,
            dateNF: 'dd"/"mm"/"yyyy',
          });
        }

        worksheet["!cols"] = columns.map(() => ({ wch: 25 })); // 50 characters wide
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
        XLSX.writeFile(
          workbook,
          `${getReportTitle({
            title: fileName || t(title),
            ...getFilterRangeDates(memoizedFilterObj),
            calendarType: preferences?.calendarType,
          })}.xlsx`,
        );
      }
      setDownloadMode(""); // Reset download mode after print
    }
  }, [
    instance.url,
    instance.loading,
    type,
    downloadMode,
    pdfReady,
    memoizedColumnMap,
    title,
    memoizedReports,
    memoizedFilterObj,
    isFetchingNextReportPage,
    hasReportNextPage,
    fileName,
    preferences?.calendarType,
    isFetchingReports,
    memoizedExcelSummary,
    showColumnTotals,
    t,
  ]);

  return (
    <>
      {(isReportsLoading ||
        isFetchingNextReportPage ||
        isFetchingReports ||
        downloadMode !== "") && (
        <RedirectLoader className="max-w-sm">
          {t(
            downloadMode === "excel"
              ? "prepareForExcelDownload"
              : "prepareForPDFDownload",
          )}
        </RedirectLoader>
      )}
      <div className="flex flex-col md:flex-row jsutify-start md:items-center gap-2">
        <PageHeader back title={title} />
        <PageActions>
          <Button
            size="2"
            intent="outline"
            disabled={disabled}
            iconStart={PrintIcon}
            className="disabled:border-0"
            onClick={() => {
              if (allowHeaderAction) {
                setDownloadMode("print");
                mixpanel.trackViewReportAction({ type, printPdf: true });
              } else {
                toast({
                  intent: "destructiveOutline",
                  title: t("reportTooLarge"),
                  description: t("reportTooLargeDesc"),
                });
              }
            }}
          >
            {t("printPDF")}
          </Button>
          <div className="flex">
            <Button
              size="2"
              disabled={disabled}
              iconStart={ExcelIcon}
              className="rounded-r-none"
              onClick={() => {
                if (allowHeaderAction) {
                  setDownloadMode("excel");
                  mixpanel.trackViewReportAction({ type, downloadExcel: true });
                } else {
                  toast({
                    intent: "destructiveOutline",
                    title: t("reportTooLarge"),
                    description: t("reportTooLargeDesc"),
                  });
                }
              }}
            >
              {t("downloadExcel")}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  size="2"
                  label="View PDF Options"
                  className="rounded-l-none bg-fill-primary-hover disabled:bg-surface-disabled disabled:pointer-events-none"
                  disabled={disabled}
                >
                  <ChevronDown />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    if (allowHeaderAction) {
                      setDownloadMode("download");
                      mixpanel.trackViewReportAction({
                        type,
                        downloadPdf: true,
                      });
                    } else {
                      toast({
                        intent: "destructiveOutline",
                        title: t("reportTooLarge"),
                        description: t("reportTooLargeDesc"),
                      });
                    }
                  }}
                >
                  <DropdownMenuIcon>
                    <DownloadIcon />
                  </DropdownMenuIcon>
                  {t("downloadPDF")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </PageActions>
      </div>
      <iframe ref={targetRef} style={{ display: "none" }} />
    </>
  );
};

export { ReportSectionHeaders };
