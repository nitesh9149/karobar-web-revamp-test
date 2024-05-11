import React from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PreviewInvoice } from "@/components/sales/preview-invoice";
import { useRouter } from "next/router";
import { getPaymentDetail } from "@/services/payments";
import { useQuery } from "@tanstack/react-query";

const PreviewInvoicePage = () => {
  const router = useRouter();
  const { paymentId } = router.query;

  const { data: paymentDetails, isLoading } = useQuery({
    queryKey: ["payment", "detail", paymentId],
    staleTime: Infinity,
    queryFn: () => getPaymentDetail(paymentId),
  });

  return (
    <div className="min-h-full pb-4 md:pb-4">
      <PreviewInvoice isLoading={isLoading} paymentDetails={paymentDetails} />
    </div>
  );
};

DashboardLayoutWrapper(PreviewInvoicePage);
export default PreviewInvoicePage;
