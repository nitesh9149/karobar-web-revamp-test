import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentSection } from "@/components/sales/payment/payment-section";

export const metadata = {
  title: "Payment In",
};

const PaymentInPage = () => {
  return (
    <Page>
      <PaymentSection />
    </Page>
  );
};

export default PaymentInPage;
