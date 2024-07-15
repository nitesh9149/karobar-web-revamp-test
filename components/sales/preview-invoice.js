import React, { useEffect, useRef, useState } from "react";
import { PreviewPdf } from "./payment/preview-pdf";
import { Button } from "../ui/button";
import { DownloadIcon, PrintIcon } from "../icons";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { PaymentActions } from "./payment/payment-actions";
import { useReactToPrint } from "react-to-print";
import { useRouter } from "next/router";
import { useTransactionDetail } from "@/query-mutations/transactions";
import { useBusinessDetail } from "@/query-mutations/business";
import Image from "next/image";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const PreviewInvoice = () => {
  const router = useRouter();
  const { paymentId } = router.query;
  const { data: paymentDetails, isLoading } = useTransactionDetail(paymentId);

  const { data: businessDetail, isBusinessDetailLoading } = useBusinessDetail();

  const targetRef = useRef();

  const [imageUrl, setImageUrl] = useState("");

  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
  });

  const setImage = useReactToPrint({
    content: () => targetRef.current,
    print: async (printIframe) => {
      const element = printIframe.contentWindow.document.body;
      // Note: Make canvas width same as report width
      const canvas = await html2canvas(element, { width: 1150, scale: 2 });
      const imageData = canvas.toDataURL("image/png");
      setImageUrl(imageData);
    },
  });

  const handleDownload = useReactToPrint({
    content: () => targetRef.current,
    onAfterPrint: () => {
      setDownloadMode(null);
    },
    print: async (printIframe) => {
      const element = printIframe.contentWindow.document.body;
      // Note: Make canvas width same as report width
      const canvas = await html2canvas(element, { width: 1150, scale: 2 });
      const imageData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imageData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${paymentDetails?.party_details?.name || ""}-payments.pdf`);
    },
  });

  const type =
    paymentDetails?.type === "payment-in" ? "Payment In" : "Payment Out";

  useEffect(() => {
    if (targetRef.current) {
      setImage();
    }
  }, [targetRef, setImage]);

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
      <div className="bg-secondary py-8 px-4 md:px-6">
        {isLoading || isBusinessDetailLoading || !imageUrl ? (
          <div className="w-full md:w-[55%] aspect-[0.9] mx-auto bg-surface animate-pulse rounded-3"></div>
        ) : (
          <div className="w-full md:w-[55%] aspect-[0.9] mx-auto flex justify-center rounded-3 bg-[#fff] relative overflow-hidden">
            <Image src={imageUrl} alt="payment-image" fill />
          </div>
        )}
      </div>
      <div className="hidden">
        <PreviewPdf
          ref={targetRef}
          type={type}
          businessDetail={businessDetail}
          paymentDetails={paymentDetails}
        />
      </div>
    </>
  );
};

export { PreviewInvoice };
