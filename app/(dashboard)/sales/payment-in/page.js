import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentInSection } from "@/components/sales/payment-in/payment-in-section";

export const metadata = {
  title: "Payment In",
};

const PaymentInPage = () => {
  return (
    <Page className="pb-8">
      <PaymentInSection />
    </Page>
  );
};

export default PaymentInPage;
