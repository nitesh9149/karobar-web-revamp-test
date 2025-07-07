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
import { HeadingSm } from "@/components/ui/typography";
import { Switch } from "@/components/ui/switch";

export const PROFIT_LOSS_DATA_MAP = [
  {
    accessor: "net_sale",
    column: "Net Sale",
    symbol: "+",
  },
  {
    accessor: "sale",
    column: "Sales",
    level: 2,
  },
  {
    accessor: "sale_return",
    column: "Sale Return",
    symbol: "-",
    level: 2,
  },
  {
    accessor: "sale_tax",
    column: "Tax Payable",
    symbol: "-",
    level: 2,
  },
  { accessor: "net_purchase", column: "Net Purchase", symbol: "-" },
  { accessor: "purchase", column: "Purchase", level: 2 },
  {
    accessor: "purchase_return",
    column: "Purchase Return",
    symbol: "-",
    level: 2,
  },
  { accessor: "purchase_tax", column: "Tax Receivable", symbol: "-", level: 2 },
  { accessor: "opening_stock", column: "Opening Stock", symbol: "-" },
  { accessor: "closing_stock", column: "Closing Stock", symbol: "+" },
  { accessor: "gross_profit_loss", column: "Gross Profit" },
  { accessor: "net_income", column: "Other Net Income", symbol: "+" },
  { accessor: "income", column: "Other Net Income", level: 2 },
  {
    accessor: "positive_party_adjustment",
    column: "Party Adjustments",
    level: 2,
  },
  { accessor: "net_expense", column: "Net Expenses", symbol: "-" },
  { accessor: "expense", column: "Expenses", level: 2 },
  {
    accessor: "negative_party_adjustment",
    column: "Party Adjustments",
    level: 2,
  },
  { accessor: "net_profit_loss", column: "Net Loss" },
];

const ProfitAndLossReportSection = ({ type }) => {
  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const [selectedDate, setSelectedDate] = useDateRangeFilter({
    keyword: DATE_FILTERS.thisMonth,
  });
  const [isHideStock, setIsHideStock] = useState(false);
  const preferences = useUserStore((state) => state.preferences);
  const { business, invoiceSettings } = useBusinessStore((state) => ({
    business: state.business,
    invoiceSettings: state.settings.invoiceSettings,
  }));

  const { data, isLoading } = useReportsProfitAndLoss({
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
    hide_stock_value: isHideStock,
  });

  const [instance, updateInstance] = usePDF({
    document: (
      <BridgeContextProvider
        value={{
          preferences,
          business,
          invoiceSettings,
          dateFormatter,
          currencyPositionFormatter,
        }}
      >
        <ProfitAndLossPdf
          reports={data}
          fromDate={selectedDate?.from}
          toDate={selectedDate?.to}
          isHideStock={isHideStock}
        />
      </BridgeContextProvider>
    ),
  });

  const targetRef = useRef(null);
  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = instance.url;
    link.setAttribute("download", "Profit And Loss Report.pdf");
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

  function filterStockData(data, isHideStock) {
    if (isHideStock) {
      return data.filter(
        (item) =>
          item.accessor !== "opening_stock" &&
          item.accessor !== "closing_stock",
      );
    }
    return data;
  }

  const handleExcelExport = () => {
    const columns = ["Particulars", "Amount"];
    const modifiedProfitLossData = filterStockData(
      PROFIT_LOSS_DATA_MAP,
      isHideStock,
    );
    const transformedReports = modifiedProfitLossData.map((profitLoss) => {
      return {
        Particulars:
          profitLoss.column === "Gross Profit"
            ? data?.[profitLoss?.accessor] < 0
              ? "Gross Loss"
              : "Gross Profit"
            : profitLoss.column === "Net Loss"
              ? data?.[profitLoss?.accessor] < 0
                ? "Net Loss"
                : "Net Profit"
              : `${profitLoss.column} ${
                  profitLoss?.symbol ? `(${profitLoss.symbol})` : ""
                }`,
        Amount: data[profitLoss.accessor ?? 0],
      };
    });
    const worksheet = XLSX.utils.json_to_sheet(transformedReports, {
      header: columns,
      raw: false,
    });
    worksheet["!cols"] = columns.map(() => ({ wch: 25 })); // 50 characters wide
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    XLSX.writeFile(workbook, "Profit And Loss Report.xlsx");
  };

  useEffect(() => {
    updateInstance(
      <BridgeContextProvider
        value={{
          preferences,
          business,
          invoiceSettings,
          dateFormatter,
          currencyPositionFormatter,
        }}
      >
        <ProfitAndLossPdf
          reports={data}
          fromDate={selectedDate?.from}
          toDate={selectedDate?.to}
          isHideStock={isHideStock}
        />
      </BridgeContextProvider>,
    );
  }, [
    data,
    invoiceSettings,
    business,
    preferences,
    updateInstance,
    isHideStock,
  ]);

  return (
    <div className="h-full pb-6 max-w-[850px]">
      <div className="flex flex-col md:flex-row jsutify-start md:items-center gap-2 pb-6">
        <PageHeader back title="Profit And Loss Report" />
        <PageActions>
          <DateRangeFilter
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
            Print PDF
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
              Download Excel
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
                  Download PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </PageActions>
      </div>
      <div
        onClick={() => {
          setIsHideStock((prev) => !prev);
        }}
        className="w-full border border-border mb-6 rounded-4 flex justify-between items-center p-4 cursor-pointer"
      >
        <HeadingSm>Hide Stock Value</HeadingSm>
        <Switch
          aria-label="Hide Stock Value"
          checked={isHideStock}
          onClick={(e) => {
            e.stopPropagation();
          }}
          onCheckedChange={setIsHideStock}
        />
      </div>
      <iframe ref={targetRef} style={{ display: "none" }} />
      <div className="space-y-4 pb-6">
        <Table containerClassName="max-h-full">
          <TableHeader>
            <TableHead>Particulars</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton col={2} />
            ) : (
              <>
                <SaleRowSection data={data} />
                <PurchaseRowSection data={data} />
                {!isHideStock && (
                  <>
                    <TableRow>
                      <TableCell>Opening Stock (-)</TableCell>
                      <TableCell className="text-right pr-10">
                        {currencyPositionFormatter(data?.opening_stock ?? 0)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Closing Stock (+)</TableCell>
                      <TableCell className="text-right pr-10">
                        {currencyPositionFormatter(data?.closing_stock ?? 0)}
                      </TableCell>
                    </TableRow>
                  </>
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
                    Gross {data?.gross_profit_loss < 0 ? "Loss" : "Profit"}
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
                    Net {data?.net_profit_loss < 0 ? "Loss" : "Profit"}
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
    </div>
  );
};

const SaleRowSection = ({ data }) => {
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen(!isOpen)}>
        <TableCell>Net Sales (+)</TableCell>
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
            <TableCell className="pl-[22px]">Sales</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.sale ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">Sales Return (-)</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.sale_return ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">Tax Payable (-)</TableCell>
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
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen(!isOpen)}>
        <TableCell>Net Purchase (-)</TableCell>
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
            <TableCell className="pl-[22px]">Purchase</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.purchase ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">Purchase Return (-)</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(data?.purchase_return ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">Tax Receivable (-)</TableCell>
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
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen(!isOpen)}>
        <TableCell>Other Net Income (+)</TableCell>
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
            <TableCell className="pl-[22px]">Other Income</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(income ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">Party Adjustments</TableCell>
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
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setOpen(!isOpen)}>
        <TableCell>Net Expenses (-)</TableCell>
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
            <TableCell className="pl-[22px]">Expenses</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(expense ?? 0)}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="pl-[22px]">Party Adjustments</TableCell>
            <TableCell className="text-right pr-10">
              {currencyPositionFormatter(partyAdjustmentAmount ?? 0)}
            </TableCell>
          </TableRow>
        </>
      )}
    </>
  );
};

export { ProfitAndLossReportSection };
