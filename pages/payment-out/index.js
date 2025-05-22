import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentSection } from "@/components/sales/payment/payment-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PAYMENT_TYPE } from "@/components/sales/payment/payment-form";
import { NextSeo } from "@/lib/next-seo";

const PaymentOutPage = () => {
  return (
    <>
      <NextSeo title="paymentOut" />
      <Page className="h-full">
        <PaymentSection type={PAYMENT_TYPE.paymentOut} />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(PaymentOutPage);
export default PaymentOutPage;
