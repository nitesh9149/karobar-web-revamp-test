import { BankStatementSection } from "@/components/reports/bank-satatement/bank-statement-section";
import { CashInHandStatementSection } from "@/components/reports/cash-in-hand-statement/cash-in-hand-statement-section";
import { DiscountReportSection } from "@/components/reports/discount-report/discount-report-section";
import { Page } from "@/components/ui/page";
import React from "react";

const ReportTypePage = ({ params: { type } }) => {
  return (
    <Page className="h-full">
      <CashInHandStatementSection />
    </Page>
  );
};

export default ReportTypePage;
