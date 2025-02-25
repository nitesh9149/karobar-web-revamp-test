import React from "react";
import { NextSeo } from "next-seo";
import { Page } from "@/components/ui/page";
import { useTranslation } from "next-i18next";
import { PaymentSection } from "@/components/sales/payment/payment-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PAYMENT_TYPE } from "@/components/sales/payment/payment-form";

const PaymentInPage = () => {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title={t("paymentIn")} />
      <Page>
        <PaymentSection type={PAYMENT_TYPE.paymentIn} />
      </Page>
    </>
  );
};

DashboardLayoutWrapper(PaymentInPage);
export default PaymentInPage;
