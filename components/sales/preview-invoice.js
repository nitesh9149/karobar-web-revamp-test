import React, { useRef } from "react";
import { PreviewPdf } from "./payment/preview-pdf";
import { Button } from "../ui/button";
import { DownloadIcon, PrintIcon, VerticalDotsIcon } from "../icons";
import { DropdownMenu, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { IconButton } from "../ui/icon-button";
import { HeadingLg } from "../ui/typography";
import { GoBackButton } from "../ui/go-back-button";
import { useReactToPrint } from "react-to-print";
import { usePDF } from "react-to-pdf";
import { PaymentActions } from "./payment/payment-actions";

const PreviewInvoice = ({ isLoading, paymentDetails }) => {
  const { toPDF, targetRef } = usePDF({ filename: "page.pdf" });
  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
  });

  const type =
    paymentDetails?.type === "payment-in" ? "Payment In" : "Payment Out";

  return (
    <>
      <div className="flex justify-between items-center px-4 md:px-6 py-6 bg-white">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          <HeadingLg>
            {type} #{paymentDetails?.idx}
          </HeadingLg>
        </div>
        <div className="flex items-center gap-3">
          <Button
            disabled={isLoading}
            size="2"
            iconStart={DownloadIcon}
            onClick={() => toPDF()}
          >
            Downlod PDF
          </Button>
          <Button
            disabled={isLoading}
            onClick={handlePrint}
            size="2"
            intent="outline"
            iconStart={PrintIcon}
          >
            Print PDF
          </Button>
          {/* <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton label="print options" intent="neutralOutline">
                <VerticalDotsIcon />
              </IconButton>
            </DropdownMenuTrigger>
          </DropdownMenu> */}
          <PaymentActions
            type={type}
            isPdfActions={true}
            paymentDetails={paymentDetails}
          />
        </div>
      </div>
      <div className="bg-secondary py-8 px-4 md:px-6">
        {isLoading ? (
          <div className="w-[1140px] my-12 aspect-[0.707] mx-auto bg-surface animate-pulse rounded-3"></div>
        ) : (
          <div className="w-full flex justify-center p-4 rounded-3">
            <PreviewPdf
              ref={targetRef}
              type={type}
              paymentDetails={paymentDetails}
            />
          </div>
        )}
      </div>
    </>
  );
};

export { PreviewInvoice };
