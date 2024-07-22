import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentSection } from "@/components/sales/payment/payment-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
import { PAYMENT_TYPE } from "@/components/sales/payment/payment-form";

const PaymentInPage = () => {
  return (
    <>
      <NextSeo title="Payment In" />
      <Page>
        <PaymentSection type={PAYMENT_TYPE.paymentIn} />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(PaymentInPage);
export default PaymentInPage;
