import React, { useEffect, useRef } from "react";
import { Button } from "../ui/button";
import { DownloadIcon, PrintIcon } from "../icons";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { PaymentActions } from "./payment/payment-actions";
import { usePDF } from "@react-pdf/renderer";
import { PreviewPaymentPdf } from "./payment/preview-payment-pdf";
import dynamic from "next/dynamic";
import { PAYMENT_TYPE_TITLE } from "./payment/payment-form";
import { useRouter } from "next/router";
import { Skeleton } from "../ui/skeleton";
import { useTransactionDetail } from "@/features/transaction/queries-mutations";
import { useBusinessDetail } from "@/features/business/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

const DynamicPdfViewer = dynamic(() => import("./pdf-viewer"), {
  ssr: false,
});

const PreviewInvoice = () => {
  const router = useRouter();
  const { paymentId } = router.query;
  const { data: paymentDetails, isLoading } = useTransactionDetail(paymentId);
  const { data: businessDetail, isBusinessDetailLoading } = useBusinessDetail();
  const targetRef = useRef(null);
  const { data: paymentMethods, isPaymentMethodsLoading } =
    usePaymentAccounts();

  const [instance, updateInstance] = usePDF({
    document: (
      <PreviewPaymentPdf
        businessDetail={businessDetail}
        paymentDetails={paymentDetails}
      />
    ),
  });

  const handlePDFDownload = () => {
    const link = document.createElement("a");
    link.setAttribute(
      "download",
      `${paymentDetails.party_details.name} ${
        PAYMENT_TYPE_TITLE[paymentDetails.type]
      }.pdf`
    );
    link.href = instance.url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const iframe = targetRef.current;
    iframe.src = instance.url;
    iframe.onload = () => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };
  };

  //update instance every time paymentDetails changes which rerenders pdf comp.
  useEffect(() => {
    updateInstance(
      <PreviewPaymentPdf
        businessDetail={businessDetail}
        paymentDetails={paymentDetails}
      />
    );
  });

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
          <Button
            size="2"
            iconStart={DownloadIcon}
            onClick={handlePDFDownload}
            disabled={isLoading || isBusinessDetailLoading}
          >
            Download PDF
          </Button>
          <Button
            size="2"
            intent="outline"
            disabled={isLoading || isBusinessDetailLoading}
            iconStart={PrintIcon}
            onClick={handlePrint}
          >
            Print PDF
          </Button>
          <PaymentActions
            type={paymentDetails?.type}
            disabled={
              isLoading || isBusinessDetailLoading || isPaymentMethodsLoading
            }
            isPdfActions={true}
            paymentMethods={paymentMethods}
            paymentDetails={paymentDetails}
          />
        </div>
      </div>
      <iframe ref={targetRef} className="hidden" />
      <div className="py-6 bg-secondary">
        {instance.loading || !instance?.url ? (
          <div className="w-[595px] h-[841px] mx-auto bg-surface animate-pulse rounded-3"></div>
        ) : (
          <div className="w-[595px] h-[841px] mx-auto rounded-3 bg-surface">
            <DynamicPdfViewer url={instance.url} pageLoading={false} />
          </div>
        )}
      </div>
    </div>
  );
};

export { PreviewInvoice };
