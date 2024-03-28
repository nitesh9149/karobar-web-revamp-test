import { BankStatementSection } from "@/components/reports/bank-satatement/bank-statement-section";
import { CashInHandStatementSection } from "@/components/reports/cash-in-hand-statement/cash-in-hand-statement-section";
import { DiscountReportSection } from "@/components/reports/discount-report/discount-report-section";
import { ItemDetailReportSection } from "@/components/reports/item-detail-report/item-detail-report-section";
import { ItemRateListReportSection } from "@/components/reports/item-rate-list-report/item-rate-list-report-section";
import { StockQuantityReportSection } from "@/components/reports/stock-quantity-report/stock-quantity-report-section";
import { Page } from "@/components/ui/page";
import React from "react";

const ReportTypePage = ({ params: { type } }) => {
  return (
    <Page className="h-full">
      <ItemRateListReportSection />
    </Page>
  );
};

export default ReportTypePage;
