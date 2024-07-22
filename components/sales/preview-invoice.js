import React, { useRef } from "react";
import { PreviewPdf } from "./payment/preview-pdf";
import { Button } from "../ui/button";
import { DownloadIcon, PrintIcon } from "../icons";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { PaymentActions } from "./payment/payment-actions";
import { useRouter } from "next/router";
import { useTransactionDetail } from "@/query-mutations/transactions";
import { useBusinessDetail } from "@/query-mutations/business";
import Image from "next/image";
import { PreviewPaymentPdf } from "./payment/preview-payment-pdf";
import { PDFViewer } from "@react-pdf/renderer";

const PreviewInvoice = () => {
  const router = useRouter();
  const { paymentId } = router.query;
  const { data: paymentDetails, isLoading } = useTransactionDetail(paymentId);

  const { data: businessDetail, isBusinessDetailLoading } = useBusinessDetail();

  const targetRef = useRef();

  const type =
    paymentDetails?.type === "payment-in" ? "Payment In" : "Payment Out";

  return (
    <>
      <div className="flex flex-col md:flex-row gap-y-4 items-start justify-between md:items-center px-4 md:px-6 py-6 bg-background">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          <HeadingLg>
            {type} #{paymentDetails?.number}
          </HeadingLg>
        </div>
        <div className="flex items-center gap-3">
          <Button
            disabled={isLoading || isBusinessDetailLoading}
            size="2"
            iconStart={DownloadIcon}
            // onClick={handleDownload}
          >
            Download PDF
          </Button>
          <Button
            disabled={isLoading || isBusinessDetailLoading}
            // onClick={handlePrint}
            size="2"
            intent="outline"
            iconStart={PrintIcon}
          >
            Print PDF
          </Button>
          <PaymentActions
            disabled={isLoading || isBusinessDetailLoading}
            type={type}
            isPdfActions={true}
            paymentDetails={paymentDetails}
          />
        </div>
      </div>
      <PDFViewer style={{ width: 610, margin: "auto", height: 900 }}>
        <PreviewPaymentPdf
          businessDetail={businessDetail}
          paymentDetails={paymentDetails}
        />
      </PDFViewer>
      {/* <div className="bg-secondary py-8 px-4 md:px-6">
        {isLoading || isBusinessDetailLoading || !imageUrl ? (
          <div className="w-full md:w-[55%] aspect-[0.9] mx-auto bg-surface animate-pulse rounded-3"></div>
        ) : (
          <div className="w-full md:w-[55%] aspect-[0.9] mx-auto flex justify-center bg-surface rounded-3 relative overflow-hidden">
            <Image src={imageUrl} alt="payment-image" fill />
          </div>
        )}
      </div> */}
    </>
  );
};

export { PreviewInvoice };
