import React from "react";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { PaymentActions } from "./payment/payment-actions";
import {
  DisplayPaymentPDF,
  DownloadPaymentPDF,
  PrintPaymentPDF,
} from "./payment/preview-payment-pdf";
import { PAYMENT_TYPE_TITLE } from "./payment/payment-form";
import { useRouter } from "next/router";
import { Skeleton } from "../ui/skeleton";
import {
  useSerialNumbers,
  useTransactionDetail,
} from "@/features/transaction/queries-mutations";
import { useBusinessDetail } from "@/features/business/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

const PreviewInvoice = () => {
  const router = useRouter();
  const { paymentId } = router.query;
  const { data: paymentDetails, isLoading } = useTransactionDetail(paymentId);
  const { data: businessDetail, isBusinessDetailLoading } = useBusinessDetail();
  const { data: paymentMethods, isPaymentMethodsLoading } =
    usePaymentAccounts();
  const {
    data: serialNumbers,
    isLoading: isSerialLoading,
    isFetching: isSerialFetching,
  } = useSerialNumbers();
  return (
    <div>
      <div className="flex flex-col md:flex-row gap-y-4 items-start justify-between md:items-center py-6 px-4 md:px-6 bg-background">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          {isLoading ? (
            <Skeleton className="w-60 h-6 rounded-4" />
          ) : (
            <HeadingLg>
              {PAYMENT_TYPE_TITLE[paymentDetails?.type]} #
              {paymentDetails?.number}
            </HeadingLg>
          )}
        </div>
        <div className="flex items-center gap-3">
          <DownloadPaymentPDF
            paymentDetails={paymentDetails}
            businessDetail={businessDetail}
            isDisabled={isLoading || isBusinessDetailLoading}
          />
          <PrintPaymentPDF
            paymentDetails={paymentDetails}
            businessDetail={businessDetail}
            isDisabled={isLoading || isBusinessDetailLoading}
          />
          <PaymentActions
            type={paymentDetails?.type}
            disabled={
              isLoading || isBusinessDetailLoading || isPaymentMethodsLoading
            }
            isPdfActions={true}
            paymentMethods={paymentMethods}
            paymentDetails={paymentDetails}
            serialNumbers={serialNumbers}
            isSerialLoading={isSerialLoading || isSerialFetching}
          />
        </div>
      </div>
      <DisplayPaymentPDF
        paymentDetails={paymentDetails}
        businessDetail={businessDetail}
      />
    </div>
  );
};

export { PreviewInvoice };
