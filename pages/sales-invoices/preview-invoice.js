import React from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PreviewInvoice } from "@/components/sales/preview-invoice-sales-and-purchase";

const PreviewInvoicePage = () => {
  return (
    <div className="">
      <PreviewInvoice />
    </div>
  );
};

DashboardLayoutWrapper(PreviewInvoicePage);
export default PreviewInvoicePage;
