import React from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PreviewInvoice } from "@/components/sales/preview-invoice";

const PreviewInvoicePage = () => {
  return (
    <div className="min-h-full pb-4 md:pb-4">
      <PreviewInvoice />
    </div>
  );
};

DashboardLayoutWrapper(PreviewInvoicePage);
export default PreviewInvoicePage;
