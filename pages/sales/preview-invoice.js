import React from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PreviewInvoice } from "@/components/sales/preview-invoice";
import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { getBusinessDetail } from "@/services/business";
import { useTransactionDetail } from "@/query-mutations/transactions";

const PreviewInvoicePage = () => {
  const router = useRouter();
  const { paymentId } = router.query;
  const businessId = Cookies.get(BUSINESS_IDX);

  const { data: paymentDetails, isLoading } = useTransactionDetail(paymentId);

  console.log("payment-details", paymentDetails);

  const { data: businessDetail, isBusinessDetailLoading } = useQuery({
    queryKey: ["business", "detail", businessId],
    staleTime: Infinity,
    queryFn: () => getBusinessDetail(businessId),
  });

  return (
    <div className="overflow-hidden">
      <PreviewInvoice
        isLoading={isLoading || isBusinessDetailLoading}
        businessDetail={businessDetail}
        paymentDetails={paymentDetails}
      />
    </div>
  );
};

DashboardLayoutWrapper(PreviewInvoicePage);
export default PreviewInvoicePage;
