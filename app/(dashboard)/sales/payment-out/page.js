import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentInSection } from "@/components/sales/payment-in/payment-in-section";

export const metadata = {
  title: "Payment Out",
};

const PaymentOutPage = () => {
  return (
    <Page className="h-full">
      <PaymentInSection type="Payment Out" />
    </Page>
  );
};

export default PaymentOutPage;
