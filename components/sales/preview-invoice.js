import React, { useRef } from "react";
import { Button } from "../ui/button";
import { DownloadIcon, PrintIcon } from "../icons";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { PaymentActions } from "./payment/payment-actions";
import { useRouter } from "next/router";
import { useTransactionDetail } from "@/query-mutations/transactions";
import { useBusinessDetail } from "@/query-mutations/business";
import { PreviewPdf } from "./payment/preview-pdf";
import { useReactToPrint } from "react-to-print";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const PreviewInvoice = () => {
  const router = useRouter();
  const { paymentId } = router.query;
  const { data: paymentDetails, isLoading } = useTransactionDetail(paymentId);

  const { data: businessDetail, isBusinessDetailLoading } = useBusinessDetail();

  const targetRef = useRef(null);

  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
  });

  const handleDownload = async () => {
    const canvas = await html2canvas(targetRef.current, {
      width: 595,
      scale: 2,
    });
    const imageData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imageData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${paymentDetails?.party_details?.name || ""}-payments.pdf`);
  };

  const type =
    paymentDetails?.type === "payment-in" ? "Payment In" : "Payment Out";

  return (
    <div>
      <div className="flex flex-col md:flex-row gap-y-4 items-start justify-between md:items-center py-6 px-4 md:px-6 bg-background">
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
            onClick={handleDownload}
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
            disabled={isLoading || isBusinessDetailLoading}
            type={type}
            isPdfActions={true}
            paymentDetails={paymentDetails}
          />
        </div>
      </div>
      <div className="w-[600px] aspect-[0.7] mx-auto pt-6">
        {isLoading || isBusinessDetailLoading ? (
          <div className="mx-auto bg-surface animate-pulse rounded-3"></div>
        ) : (
          <div className="aspect-[0.7] mx-auto flex justify-center rounded-3 relative overflow-hidden">
            <PreviewPdf
              ref={targetRef}
              businessDetail={businessDetail}
              paymentDetails={paymentDetails}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export { PreviewInvoice };
