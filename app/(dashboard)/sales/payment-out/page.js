import React from "react";
import { Page } from "@/components/ui/page";
import { PaymentSection } from "@/components/sales/payment/payment-section";

export const metadata = {
  title: "Payment Out",
};

const PaymentOutPage = () => {
  return (
    <Page className="h-full">
      <PaymentSection type="Payment Out" />
    </Page>
  );
};

export default PaymentOutPage;
