import React, { useState } from "react";
import { PreviewPdf } from "./payment/preview-pdf";
import { Button } from "../ui/button";
import { DownloadIcon, PrintIcon } from "../icons";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { usePDF } from "react-to-pdf";
import { PaymentActions } from "./payment/payment-actions";
import { useReactToPrint } from "react-to-print";
import { useRouter } from "next/router";
import { useTransactionDetail } from "@/query-mutations/transactions";
import { useBusinessDetail } from "@/query-mutations/business";
import { getPrefixAndSerialNumber } from "./payment/prefix-form";
import { ToWords } from "to-words";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";

const PreviewInvoice = () => {
  const router = useRouter();
  const { paymentId } = router.query;
  const [isPDFLoading, setPDFLoading] = useState(false);
  const { data: paymentDetails, isLoading } = useTransactionDetail(paymentId);

  const { data: businessDetail, isBusinessDetailLoading } = useBusinessDetail();
  const { toPDF, targetRef } = usePDF({
    filename: `${paymentDetails?.party_details?.name || ""}-payments.pdf`,
  });

  const handlePDFDownload = () => {
    setPDFLoading(true);
    toPDF();
    setPDFLoading(false);
  };

  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
  });

  const type =
    paymentDetails?.type === "payment-in" ? "Payment In" : "Payment Out";

  const [prefix, serialNumber] = getPrefixAndSerialNumber(
    paymentDetails?.number
  );

  return (
    <>
      <div className="flex flex-col md:flex-row gap-y-4 items-start justify-between md:items-center px-4 md:px-6 py-6 bg-background">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          <HeadingLg>
            {type} #{serialNumber}
          </HeadingLg>
        </div>
        <div className="flex items-center gap-3">
          <Button
            disabled={isLoading || isBusinessDetailLoading || isPDFLoading}
            size="2"
            iconStart={DownloadIcon}
            onClick={handlePDFDownload}
          >
            Download PDF
          </Button>
          <Button
            disabled={isLoading || isBusinessDetailLoading}
            onClick={handlePrint}
            size="2"
            intent="outline"
            iconStart={PrintIcon}
          >
            Print PDF
          </Button>
          <PaymentActions
            type={type}
            isPdfActions={true}
            paymentDetails={paymentDetails}
          />
        </div>
      </div>
      <div className="bg-secondary py-8 px-4 md:px-6">
        {isLoading || isBusinessDetailLoading ? (
          <div className="w-[1140px] my-12 aspect-[0.707] mx-auto bg-surface animate-pulse rounded-3"></div>
        ) : (
          <div className="w-[1150px] mx-auto flex justify-center rounded-3 bg-[#fff] overflow-hidden">
            <PreviewPdf
              ref={targetRef}
              type={type}
              businessDetail={businessDetail}
              paymentDetails={paymentDetails}
            />
          </div>
        )}
      </div>
    </>
  );
};

export { PreviewInvoice };
