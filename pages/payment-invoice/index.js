import React from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PreviewInvoice } from "@/components/sales/preview-invoice";

const PreviewInvoicePage = () => {
  return (
    <div className="">
      <PreviewInvoice />
    </div>
  );
};

DashboardLayoutWrapper(PreviewInvoicePage);
export default PreviewInvoicePage;
