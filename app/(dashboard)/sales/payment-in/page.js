import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentInSection } from "@/components/sales/payment-in/payment-in-section";

export const metadata = {
  title: "Payment In",
};

const PaymentInPage = () => {
  return (
    <Page className="h-full">
      <PaymentInSection />
    </Page>
  );
};

export default PaymentInPage;
