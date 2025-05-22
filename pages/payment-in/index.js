import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentSection } from "@/components/sales/payment/payment-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PAYMENT_TYPE } from "@/components/sales/payment/payment-form";
import { NextSeo } from "@/lib/next-seo";

const PaymentInPage = () => {
  return (
    <>
      <NextSeo title="paymentIn" />
      <Page>
        <PaymentSection type={PAYMENT_TYPE.paymentIn} />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(PaymentInPage);
export default PaymentInPage;
