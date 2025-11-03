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
import { useReportsProfitAndLoss } from "@/features/reports/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  ChevronDown,
  ChevronRight,
  DownloadIcon,
  ExcelIcon,
  InfoIconBlueFilled,
  PrintIcon,
} from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Button } from "@/components/ui/button";
import { PageActions, PageHeader } from "@/components/ui/page";
import {
  DateRangeFilter,
  useDateRangeFilter,
} from "@/components/date-range-filter";
import { DATE_FILTERS } from "@/data/constants";
import { usePDF } from "@react-pdf/renderer";
import { BridgeContextProvider } from "@/context/bridge-context";
import { ProfitAndLossPdf } from "./profit-and-loss-pdf";
import { useUserStore } from "@/stores/user";
import * as XLSX from "xlsx";
import { useBusinessStore } from "@/stores/business";
import { cn, formatDateToISOWithTime } from "@/utils";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { HeadingSm } from "@/components/ui/typography";
import { Switch } from "@/components/ui/switch";
import { useTranslatedTypeWithNumber } from "@/hooks/use-translated-type";
import { useLanguage } from "@/hooks/use-language";
import Link from "next/link";

export const PROFIT_LOSS_DATA_MAP = [
  {
    accessor: "net_sale",
    column: "netSale",
    symbol: "+",
  },
  {
    accessor: "sale",
    column: "sales",
    level: 2,
  },
  {
    accessor: "sale_return",
    column: "salesReturn",
    symbol: "-",
    level: 2,
  },
  {
    accessor: "sale_tax",
    column: "taxPayable",
    symbol: "-",
    level: 2,
  },
  { accessor: "net_purchase", column: "netPurchase", symbol: "-" },
  { accessor: "purchase", column: "purchase", level: 2 },
  {
    accessor: "purchase_return",
    column: "purchaseReturn",
    symbol: "-",
    level: 2,
  },
  { accessor: "purchase_tax", column: "taxReceivable", symbol: "-", level: 2 },
  { accessor: "cogs_value", column: "costOfGoodsSold", symbol: "-" },
  { accessor: "stock_addition", column: "stockAdditions", symbol: "-" },
  { accessor: "stock_reduction", column: "stockReductions", symbol: "+" },
  { accessor: "opening_stock", column: "openingStock", symbol: "-" },
  { accessor: "closing_stock", column: "closingStock", symbol: "+" },
  { accessor: "gross_profit_loss", column: "grossProfit" },
  { accessor: "net_income", column: "otherNetIncome", symbol: "+" },
  { accessor: "income", column: "otherIncome", level: 2 },
  {
    accessor: "positive_party_adjustment",
    column: "partyAdjustments",
    level: 2,
  },

  { accessor: "net_expense", column: "netExpenses", symbol: "-" },
  { accessor: "expense", column: "expenses", level: 2 },
  {
    accessor: "negative_party_adjustment",
    column: "partyAdjustments",
    level: 2,
  },
  { accessor: "net_profit_loss", column: "netLoss" },
];

const ProfitAndLossReportSection = ({ type }) => {
  const { t } = useTranslation();
  const [selectedLanguage] = useLanguage();
  const dateFormatter = useDateFormatter();
  const translateTypeWithNo = useTranslatedTypeWithNumber();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const [showStockBasedProfit, setShowStockBasedProfit] = useState(false);
  const preferences = useUserStore((state) => state.preferences);
  const { business, invoiceSettings } = useBusinessStore((state) => ({
    business: state.business,
    invoiceSettings: state.settings.invoiceSettings,
  }));

  const startDate = formatDateToISOWithTime(selectedDate.from);
  const endDate = formatDateToISOWithTime(selectedDate.to, false);

  const query = {
    ...(startDate ? { start_date: startDate } : {}),
    ...(endDate ? { end_date: endDate } : {}),
  };

  const { data, isLoading } = useReportsProfitAndLoss({
    start_date: startDate,
    end_date: endDate,
    show_stock_based_profit: showStockBasedProfit,
  });

  const [instance, updateInstance] = usePDF({
    document: (
      <BridgeContextProvider
        value={{
          t,
          business,
          preferences,
          dateFormatter,
          invoiceSettings,
          selectedLanguage,
          translateTypeWithNo,
          currencyPositionFormatter,
        }}
      >
        <ProfitAndLossPdf
          reports={data}
          fromDate={selectedDate?.from}
          toDate={selectedDate?.to}
          showStockBasedProfit={showStockBasedProfit}
        />
      </BridgeContextProvider>
    ),
  });

  const targetRef = useRef(null);
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = instance.url;

    link.setAttribute("download", `${t("profitAndLossReport")}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const handlePrint = () => {
    const iframe = targetRef.current;
    iframe.src = instance.url;
    iframe.onload = () => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };
  };

  const handleExcelExport = () => {
    const translatedColumns = ["particulars", "amount"].map(t);
    const modifiedProfitLossData = filterStockData(
      PROFIT_LOSS_DATA_MAP,
      showStockBasedProfit,
    );

    const transformedReports = modifiedProfitLossData.map(
      ({ accessor, column, symbol }) => {
        return {
          [t("particulars")]:
            column === "grossProfit"
              ? data?.[accessor] < 0
                ? t("grossLoss")
                : t("grossProfit")
              : column === "netLoss"
                ? data?.[accessor] < 0
                  ? t("netLoss")
                  : t("netProfit")
                : `${t(column)} ${symbol ? `(${symbol})` : ""}`,
          [t("amount")]: data[accessor ?? 0],
        };
      },
    );

    const worksheet = XLSX.utils.json_to_sheet(transformedReports, {
      raw: false,
      header: translatedColumns,
    });

    worksheet["!cols"] = translatedColumns.map(() => ({ wch: 25 })); // 50 characters wide
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    XLSX.writeFile(workbook, `${t("profitAndLossReport")}.xlsx`);
  };

  useEffect(() => {
    updateInstance(
      <BridgeContextProvider
        value={{
          t,
          preferences,
          selectedLanguage,
          business,
          invoiceSettings,
          dateFormatter,
          translateTypeWithNo,
          currencyPositionFormatter,
        }}
      >
        <ProfitAndLossPdf
          reports={data}
          fromDate={selectedDate?.from}
          toDate={selectedDate?.to}
          showStockBasedProfit={showStockBasedProfit}
        />
      </BridgeContextProvider>,
    );
  }, [
    data,
    selectedLanguage,
    invoiceSettings,
    business,
    preferences,
    updateInstance,
    t,
    dateFormatter,
    currencyPositionFormatter,
    selectedDate?.from,
    selectedDate?.to,
    showStockBasedProfit,
    translateTypeWithNo,
  ]);

  return (
    <div className="h-full pb-6 max-w-[850px]">
      <div className="flex flex-col md:flex-row justify-start md:items-center gap-2 pb-6">
        <PageHeader back title="profitAndLossReport" />
        <PageActions>
          <DateRangeFilter
            removeAllDateOption
            selected={selectedDate}
            onSelect={(range) => {
              setSelectedDate(range);
              mixpanel.trackViewReportFilters({ type, dateRange: range });
            }}
          />
          <Button
            iconStart={PrintIcon}
            size="2"
            intent="outline"
            className="disabled:border-0"
            disabled={isLoading || instance.loading}
            onClick={() => {
              handlePrint();
              mixpanel.trackViewReportAction({ type, printPdf: true });
            }}
          >
            {t("printPDF")}
          </Button>
          <div className="flex">
            <Button
              size="2"
              disabled={isLoading}
              iconStart={ExcelIcon}
              className="rounded-r-none"
              onClick={() => {
                handleExcelExport();
                mixpanel.trackViewReportAction({ type, downloadExcel: true });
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
                  disabled={isLoading || instance.loading}
                >
                  <ChevronDown />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    handleDownload();
                    mixpanel.trackViewReportAction({ type, downloadPdf: true });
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
      <div
        onClick={() => {
          setShowStockBasedProfit((prev) => !prev);
        }}
        className="w-full border border-border mb-6 rounded-4 flex justify-between items-center p-4 cursor-pointer"
      >
        <HeadingSm>{t("showStockBasedProfit")}</HeadingSm>
        <Switch
          aria-label="Hide Stock Value"
          checked={showStockBasedProfit}
          onClick={(e) => {
            e.stopPropagation();
          }}
          onCheckedChange={setShowStockBasedProfit}
        />
      </div>
      <iframe ref={targetRef} style={{ display: "none" }} />
      <div className="space-y-4 pb-6">
        <Table containerClassName="max-h-full">
          <TableHeader>
            <TableHead>{t("particulars")}</TableHead>
            <TableHead className="text-right">{t("amount")}</TableHead>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton col={2} />
            ) : (
              <>
                {showStockBasedProfit ? (
                  <SaleRowSection data={data} />
                ) : (
                  <TableRow>
                    <TableCell>{t("netSales")} (+)</TableCell>
                    <TableCell className="flex gap-3 justify-end pr-10">
                      {currencyPositionFormatter(data?.net_sale ?? 0)}
                    </TableCell>
                  </TableRow>
                )}

                {showStockBasedProfit && <PurchaseRowSection data={data} />}
                {showStockBasedProfit ? (
                  <>
                    <TableRow>
                      <TableCell>{t("stockAdditions")} (-)</TableCell>
                      <TableCell className="text-right pr-10">
                        {currencyPositionFormatter(data?.stock_addition ?? 0)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>{t("stockReductions")} (+)</TableCell>
                      <TableCell className="text-right pr-10">
                        {currencyPositionFormatter(data?.stock_reduction ?? 0)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>{t("openingStock")} (-)</TableCell>
                      <TableCell className="text-right pr-10">
                        {currencyPositionFormatter(data?.opening_stock ?? 0)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>{t("closingStock")} (+)</TableCell>
                      <TableCell className="text-right pr-10">
                        {currencyPositionFormatter(data?.closing_stock ?? 0)}
                      </TableCell>
                    </TableRow>
                  </>
                ) : (
                  <TableRow>
                    <TableCell>{t("costOfGoodsSold")} (-)</TableCell>
                    <TableCell className="flex gap-3 justify-end pr-10">
                      {currencyPositionFormatter(data?.cogs_value ?? 0)}
                    </TableCell>
                  </TableRow>
                )}

                <TableRow
                  className={
                    data?.gross_profit_loss < 0
                      ? "!bg-surface-error"
                      : data?.gross_profit_loss > 0
                        ? "!bg-surface-primary"
                        : ""
                  }
                >
                  <TableCell className="font-medium">
                    {t(
                      data?.gross_profit_loss < 0 ? "grossLoss" : "grossProfit",
                    )}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "font-semibold text-right pr-10",
                      data?.gross_profit_loss < 0 && "text-error-active",
                      data?.gross_profit_loss > 0 && "text-primary-hover",
                    )}
                  >
                    {currencyPositionFormatter(
                      Math.abs(data?.gross_profit_loss ?? 0),
                    )}
                  </TableCell>
                </TableRow>

                <IncomeRowSection
                  income={data.income}
                  netIncome={data.net_income}
                  partyAdjustmentAmount={data.positive_party_adjustment}
                />
                <ExpenseRowSection
                  expense={data.expense}
                  netExpense={data.net_expense}
                  partyAdjustmentAmount={data.negative_party_adjustment}
                />
                <TableRow
                  className={
                    data?.net_profit_loss < 0
                      ? "!bg-surface-error"
                      : data?.net_profit_loss > 0
                        ? "!bg-surface-primary"
                        : ""
                  }
                >
                  <TableCell className="font-medium">
                    {t(data?.net_profit_loss < 0 ? "netLoss" : "netProfit")}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "font-semibold text-right pr-10",
                      data?.net_profit_loss < 0 && "text-error-active",
                      data?.net_profit_loss > 0 && "text-primary-hover",
                    )}
                  >
                    {currencyPositionFormatter(
                      Math.abs(data?.net_profit_loss ?? 0),
                    )}
                  </TableCell>
                </TableRow>
              </>
            )}
          </TableBody>
        </Table>
      </div>
      {data?.transactions_without_items > 0 && !showStockBasedProfit && (
        <Link
          href={{
            pathname: "/reports/transactions-without-items",
            query,
          }}
          className="bg-surface-info p-3 rounded-4 text-info-hover font-medium flex items-center gap-2 cursor-pointer"
        >
          <InfoIconBlueFilled />{" "}
          <span>
            {t("transactionsWithoutItemsDescription", {
              count: data?.transactions_without_items,
            })}
          </span>
          <ChevronRight />
        </Link>
      )}
    </div>
  );
};

const SaleRowSection = ({ data }) => {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen(!isOpen)}>
        <TableCell>{t("netSales")} (+)</TableCell>
        <TableCell className="flex gap-3 justify-end">
          <span>{currencyPositionFormatter(data?.net_sale ?? 0)}</span>
          <IconButton className="w-5 h-5" intent="transparent">
            {isOpen ? <ChevronDown /> : <ChevronRight />}
          </IconButton>
        </TableCell>
      </TableRow>
      {isOpen && (
        <>
          <TableRow>
            <TableCell className="pl-[22px]">{t("sales")}</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.sale ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">{t("salesReturn")} (-)</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.sale_return ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">{t("taxPayable")} (-)</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.sale_tax)}
            </TableCell>
          </TableRow>
        </>
      )}
    </>
  );
};

const PurchaseRowSection = ({ data }) => {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen(!isOpen)}>
        <TableCell>{t("netPurchase")} (-)</TableCell>
        <TableCell className="flex gap-3 justify-end">
          <span>{currencyPositionFormatter(data?.net_purchase ?? 0)}</span>
          <IconButton className="w-5 h-5" intent="transparent">
            {isOpen ? <ChevronDown /> : <ChevronRight />}
          </IconButton>
        </TableCell>{" "}
      </TableRow>
      {isOpen && (
        <>
          <TableRow>
            <TableCell className="pl-[22px]">{t("purchase")}</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.purchase ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">
              {t("purchaseReturn")} (-)
            </TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.purchase_return ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">
              {t("taxReceivable")} (-)
            </TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.purchase_tax)}
            </TableCell>
          </TableRow>
        </>
      )}
    </>
  );
};

const IncomeRowSection = ({ netIncome, income, partyAdjustmentAmount }) => {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen(!isOpen)}>
        <TableCell>{t("otherNetIncome")} (+)</TableCell>
        <TableCell className="flex gap-3 justify-end">
          <span>{currencyPositionFormatter(netIncome ?? 0)}</span>
          <IconButton className="w-5 h-5" intent="transparent">
            {isOpen ? <ChevronDown /> : <ChevronRight />}
          </IconButton>
        </TableCell>
      </TableRow>
      {isOpen && (
        <>
          <TableRow>
            <TableCell className="pl-[22px]">{t("otherIncome")}</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(income ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">{t("partyAdjustments")}</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(partyAdjustmentAmount ?? 0)}
            </TableCell>
          </TableRow>
        </>
      )}
    </>
  );
};

const ExpenseRowSection = ({ netExpense, expense, partyAdjustmentAmount }) => {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen(!isOpen)}>
        <TableCell>{t("netExpenses")} (-)</TableCell>
        <TableCell className="flex gap-3 justify-end">
          <span>{currencyPositionFormatter(netExpense ?? 0)}</span>
          <IconButton className="w-5 h-5" intent="transparent">
            {isOpen ? <ChevronDown /> : <ChevronRight />}
          </IconButton>
        </TableCell>
      </TableRow>
      {isOpen && (
        <>
          <TableRow>
            <TableCell className="pl-[22px]">{t("expenses")}</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(expense ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">{t("partyAdjustments")}</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(partyAdjustmentAmount ?? 0)}
            </TableCell>
          </TableRow>
        </>
      )}
    </>
  );
};

function filterStockData(data, showStockBasedProfit) {
  const excluded = showStockBasedProfit
    ? ["cogs_value"]
    : [
        "stock_addition",
        "stock_reduction",
        "opening_stock",
        "closing_stock",
        "net_purchase",
        "sale",
        "sale_return",
        "sale_tax",
        "purchase",
        "purchase_return",
        "purchase_tax",
      ];

  return data.filter((item) => !excluded.includes(item.accessor));
}

export { ProfitAndLossReportSection, filterStockData };
