import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentSection } from "@/components/sales/payment/payment-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";

const PaymentInPage = () => {
  return (
    <>
      <NextSeo title="Payment In" />
      <Page>
        <PaymentSection />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(PaymentInPage);
export default PaymentInPage;
