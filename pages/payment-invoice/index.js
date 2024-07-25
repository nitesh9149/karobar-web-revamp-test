import React from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PreviewInvoice } from "@/components/sales/preview-invoice";

const PreviewInvoicePage = () => {
  return (
    <div className="bg-secondary pb-6">
      <PreviewInvoice />
    </div>
  );
};

DashboardLayoutWrapper(PreviewInvoicePage);
export default PreviewInvoicePage;
