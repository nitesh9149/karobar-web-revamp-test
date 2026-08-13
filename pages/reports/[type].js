import { ALlPartyReportSection } from "@/components/reports/all-party-report/all-party-report-section";
import { AllTransactionsReportSection } from "@/components/reports/all-transactions-report/all-transactions-report-section";
import { BankStatementReportSection } from "@/components/reports/bank-satatement/bank-statement-section";
import { CashInHandReportSection } from "@/components/reports/cash-in-hand-statement/cash-in-hand-statement-section";
import { DayBookReportSection } from "@/components/reports/day-book-report/day-book-report-section";
import { DiscountReportSection } from "@/components/reports/discount-report/discount-report-section";
import { IncomeExpenseCategorySection } from "@/components/reports/expense-category/expense-category-section";
import { ExpenseTransactionSection } from "@/components/reports/expense-transaction/expense-transaction-section";
import { IncomeExpenseTransactionSection } from "@/components/reports/income-expense-transactions/income-expense-transaction-section";
import { StockDetailReportSection } from "@/components/reports/item-detail-report/item-detail-report-section";
import { StockRateListReportSection } from "@/components/reports/item-rate-list-report/item-rate-list-report-section";
import { LowStockReportSection } from "@/components/reports/low-stock-report/low-stock-report-section";
import { PartyStatementReportSection } from "@/components/reports/party-statement/party-statement-section";
import { ProfitAndLossReportSection } from "@/components/reports/profit-and-loss-report/profit-and-loss-report-section";
import { SalesReportSection } from "@/components/reports/sales-report/sales-report-section";
import { StaffReportSection } from "@/components/reports/staff-report/staff-report-section";
import { StockQuantityReportSection } from "@/components/reports/stock-quantity-report/stock-quantity-report-section";
import { StockSummaryReportSection } from "@/components/reports/stock-summary-report/stock-summary-report-section";
import { VATSalesReportSection } from "@/components/reports/vat-sales-report/vat-sales-report-section";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";
import { useRouter } from "next/router";
import { useErrorBoundary } from "react-error-boundary";

const ReportTypePage = () => {
  const router = useRouter();
  const { showBoundary } = useErrorBoundary();
  const section = router.query.type;

  let Comp;
  let type = "";

  switch (section) {
    case "sales":
      Comp = SalesReportSection;
      type = "sale";
      break;
    case "sales-return":
      Comp = SalesReportSection;
      type = "sale-return";
      break;
    case "purchase-return":
      Comp = SalesReportSection;
      type = "purchase-return";
      break;
    case "purchase":
      Comp = SalesReportSection;
      type = "purchase";
      break;
    case "day-book":
      Comp = DayBookReportSection;
      break;
    case "all-transactions":
      Comp = AllTransactionsReportSection;
      break;
    case "party-statement":
      Comp = PartyStatementReportSection;
      break;
    case "all-party":
      Comp = ALlPartyReportSection;
      break;
    case "stock-summary":
      Comp = StockSummaryReportSection;
      break;
    case "item-list":
      Comp = StockRateListReportSection;
      break;
    case "low-stock-summary":
      Comp = LowStockReportSection;
      break;
    case "stock-quantity":
      Comp = StockQuantityReportSection;
      break;
    case "item-detail":
      Comp = StockDetailReportSection;
      break;
    case "expense-transaction":
      Comp = ExpenseTransactionSection;
      type = "expense";
      break;
    case "expense-category":
      Comp = IncomeExpenseCategorySection;
      type = "expense";
      break;
    case "income-category":
      Comp = IncomeExpenseCategorySection;
      type = "income";
      break;
    case "income-transaction":
      Comp = ExpenseTransactionSection;
      type = "income";
      break;
    case "income-expense-transaction":
      Comp = IncomeExpenseTransactionSection;
      break;
    case "cash-in-hand-statement":
      Comp = CashInHandReportSection;
      break;
    case "bank-statement":
      Comp = BankStatementReportSection;
      break;
    case "discount":
      Comp = DiscountReportSection;
      break;
    case "tax-sales":
      Comp = VATSalesReportSection;
      type = "sale";
      break;
    case "tax-purchase-expense":
      Comp = VATSalesReportSection;
      type = "purchase";
      break;
    case "profit-and-loss":
      Comp = ProfitAndLossReportSection;
      break;
    case "staff-report":
      Comp = StaffReportSection;
      break;

    default:
      showBoundary({ response: { status: 404 } });
      break;
  }

  return (
    <>
      <NextSeo
        title={`${section
          ?.toLowerCase()
          ?.replace(/-/g, " ")
          ?.replace(/\b\w/g, (char) => char.toUpperCase())} Report`}
      />
      <Page className="h-full">
        <Comp type={type || section} />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(ReportTypePage);

export default ReportTypePage;
