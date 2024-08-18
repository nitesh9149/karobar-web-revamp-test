import { AllPartyReportSection } from "@/components/reports/all-party-report/all-party-report-section";
import { AllTransactionsReportSection } from "@/components/reports/all-transactions-report/all-transactions-report-section";
import { BankStatementSection } from "@/components/reports/bank-satatement/bank-statement-section";
import { CashInHandStatementSection } from "@/components/reports/cash-in-hand-statement/cash-in-hand-statement-section";
import { DayBookReportSection } from "@/components/reports/day-book-report/day-book-report-section";
import { DiscountReportSection } from "@/components/reports/discount-report/discount-report-section";
import { IncomeExpenseCategorySection } from "@/components/reports/expense-category/expense-category-section";
import { ExpenseTransactionSection } from "@/components/reports/expense-transaction/expense-transaction-section";
import { ItemDetailReportSection } from "@/components/reports/item-detail-report/item-detail-report-section";
import { ItemRateListReportSection } from "@/components/reports/item-rate-list-report/item-rate-list-report-section";
import { LowStockReportSection } from "@/components/reports/low-stock-report/low-stock-report-section";
import { PartyStatementSection } from "@/components/reports/party-statement/party-statement-section";
import { SalesReportSection } from "@/components/reports/sales-report/sales-report-section";
import { StockQuantityReportSection } from "@/components/reports/stock-quantity-report/stock-quantity-report-section";
import { StockSummaryReportSection } from "@/components/reports/stock-summary-report/stock-summary-report-section";
import { VATSalesReportSection } from "@/components/reports/vat-sales-report/vat-sales-report-section";
import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useRouter } from "next/router";

const ReportTypePage = () => {
  const router = useRouter();
  const section = router.query.type;
  let Comp;
  let type = "";
  switch (section) {
    case "sales-report":
      Comp = SalesReportSection;
      type = "sale";
      break;
    case "sales-return-report":
      Comp = SalesReportSection;
      type = "sale-return";
      break;
    case "purchase-return-report":
      Comp = SalesReportSection;
      type = "purchase-return";
      break;
    case "purchase-report":
      Comp = SalesReportSection;
      type = "purchase";
      break;
    case "day-book-report":
      Comp = DayBookReportSection;
      break;
    case "all-transactions-report":
      Comp = AllTransactionsReportSection;
      break;
    case "party-statement":
      Comp = PartyStatementSection;
      break;
    case "all-party-report":
      Comp = AllPartyReportSection;
      break;
    case "stock-summary-statement":
      Comp = StockSummaryReportSection;
      break;
    case "item-detail-report":
      Comp = ItemDetailReportSection;
      break;
    case "item-reate-list-report":
      Comp = ItemRateListReportSection;
      break;
    case "low-stock-summary-report":
      Comp = LowStockReportSection;
      break;
    case "stock-quantity-report":
      Comp = StockQuantityReportSection;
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
    case "cash-in-hand-statement":
      Comp = CashInHandStatementSection;
      break;
    case "bank-statement":
      Comp = BankStatementSection;
      break;
    case "discount-report":
      Comp = DiscountReportSection;
      break;
    case "vat-sales":
      Comp = VATSalesReportSection;
      break;
    // case "vat-purchase":
    //   Comp = ;
    //   break;
    default:
      Comp = SalesReportSection;
      break;
  }
  return (
    <Page className="h-full">
      <Comp type={type} />
    </Page>
  );
};

DashboardLayoutWrapper(ReportTypePage);
export default ReportTypePage;
