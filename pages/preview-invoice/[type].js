import React from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PreviewInvoice as PreviewInvoiceSalesAndPurchase } from "@/components/sales/preview-invoice-sales-and-purchase";
import { useRouter } from "next/router";
import { PreviewInvoice as PreviewInvoicePayment } from "@/components/sales/preview-invoice";

const PreviewInvoicePage = () => {
  const router = useRouter();
  const type = router.query.type;
  const isPaymentInvoice = type === "payment-in" || type === "payment-out";
  return (
    <div>
      {isPaymentInvoice ? (
        <PreviewInvoicePayment />
      ) : (
        <PreviewInvoiceSalesAndPurchase />
      )}
    </div>
  );
};

DashboardLayoutWrapper(PreviewInvoicePage);
export default PreviewInvoicePage;
