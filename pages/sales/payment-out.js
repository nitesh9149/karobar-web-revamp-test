import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentSection } from "@/components/sales/payment/payment-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

const PaymentOutPage = () => {
  return (
    <Page className="h-full">
      <PaymentSection type="Payment Out" />
    </Page>
  );
};

DashboardLayoutWrapper(PaymentOutPage);
export default PaymentOutPage;
