import React, { useRef } from "react";
import { Button } from "../ui/button";
import { DownloadIcon, PrintIcon } from "../icons";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { PaymentActions } from "./payment/payment-actions";
import { usePDF } from "@react-pdf/renderer";
import { PreviewPaymentPdf } from "./payment/preview-payment-pdf";
import dynamic from "next/dynamic";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { PAYMENT_TYPE_TITLE } from "./payment/payment-form";

const DynamicPdfViewer = dynamic(() => import("./pdf-viewer"), {
  ssr: false,
});

const PreviewInvoice = ({ businessDetail, paymentDetails }) => {
  const targetRef = useRef(null);

  const [instance] = usePDF({
    document: (
      <PreviewPaymentPdf
        businessDetail={businessDetail}
        paymentDetails={paymentDetails}
      />
    ),
  });

  const handlePDFDownload = () => {
    const link = document.createElement("a");
    link.setAttribute("download", "test.pdf");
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

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-y-4 items-start justify-between md:items-center py-6 px-4 md:px-6 bg-background">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          <HeadingLg>
            {PAYMENT_TYPE_TITLE[paymentDetails?.type]} #{paymentDetails?.number}
          </HeadingLg>
        </div>
        <div className="flex items-center gap-3">
          <Button size="2" iconStart={DownloadIcon} onClick={handlePDFDownload}>
            Download PDF
          </Button>
          <Button
            size="2"
            intent="outline"
            iconStart={PrintIcon}
            onClick={handlePrint}
          >
            Print PDF
          </Button>
          <PaymentActions
            type={paymentDetails?.type}
            isPdfActions={true}
            paymentDetails={paymentDetails}
          />
        </div>
      </div>
      <iframe ref={targetRef} className="hidden" />
      <div className="w-[600px] aspect-[0.7] mx-auto pt-6">
        {instance.loading || !instance?.url ? (
          <div className="w-[600px] aspect-[0.7] mx-auto bg-surface animate-pulse rounded-3"></div>
        ) : (
          <div className="aspect-[0.7] mx-auto flex justify-center rounded-3 relative overflow-hidden">
            <DynamicPdfViewer
              url={instance.url}
              loading={
                <div className="w-[600px] aspect-[0.7] mx-auto bg-surface animate-pulse rounded-3" />
              }
              pageLoading={
                <div className="w-[600px] aspect-[0.7] mx-auto bg-surface animate-pulse rounded-3" />
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};

export { PreviewInvoice };
