import React from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { PreviewInvoice } from "@/components/sales/preview-invoice";
import { useRouter } from "next/router";
import { useBusinessDetail } from "@/query-mutations/business";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";

const PreviewInvoicePage = () => {
  const router = useRouter();
  const { paymentId } = router.query;
  const { data: paymentDetails, isLoading } = useTransactionDetail(paymentId);
  const { data: businessDetail, isBusinessDetailLoading } = useBusinessDetail();

  return (
    <div className="bg-secondary pb-6">
      {isLoading || isBusinessDetailLoading ? (
        <span>loading</span>
      ) : (
        <PreviewInvoice
          paymentDetails={paymentDetails}
          businessDetail={businessDetail}
        />
      )}
    </div>
  );
};

DashboardLayoutWrapper(PreviewInvoicePage);
export default PreviewInvoicePage;
