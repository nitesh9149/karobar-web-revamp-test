import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentSection } from "@/components/sales/payment/payment-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

const PaymentInPage = () => {
  return (
    <Page>
      <PaymentSection />
    </Page>
  );
};

DashboardLayoutWrapper(PaymentInPage);
export default PaymentInPage;
