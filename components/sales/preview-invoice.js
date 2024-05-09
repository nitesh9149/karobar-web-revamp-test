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

const PreviewInvoice = () => {
  const { toPDF, targetRef } = usePDF({ filename: "page.pdf" });
  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
  });

  return (
    <>
      <div className="flex justify-between items-center px-4 md:px-6 py-6 bg-white">
        <div className="flex gap-1 items-center">
          <GoBackButton />
          <HeadingLg>Payment In #12</HeadingLg>
        </div>
        <div className="flex items-center gap-3">
          <Button size="2" iconStart={DownloadIcon} onClick={() => toPDF()}>
            Downlod PDF
          </Button>
          <Button
            onClick={handlePrint}
            size="2"
            intent="outline"
            iconStart={PrintIcon}
          >
            Print PDF
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton label="print options" intent="neutralOutline">
                <VerticalDotsIcon />
              </IconButton>
            </DropdownMenuTrigger>
          </DropdownMenu>
        </div>
      </div>
      <div className="bg-secondary py-8 px-4 md:px-6">
        <div className="w-full flex justify-center p-4 rounded-3">
          <PreviewPdf ref={targetRef} />
        </div>
      </div>
    </>
  );
};

export { PreviewInvoice };
