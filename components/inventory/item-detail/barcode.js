import {
  ChevronLeft,
  ChevronRight,
  DownloadIcon,
  PrintIcon,
  ShareIcon,
} from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBase,
  DialogCross,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  BodyXs,
  Heading2xl,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useState } from "react";
import Barcode from "react-barcode";
import { usePDF } from "react-to-pdf";
import { useReactToPrint } from "react-to-print";

export function BarcodeSection({ code = "", name = "Item" }) {
  const [isPdfLoading, setPDFLoading] = useState(false);

  const { t } = useTranslation();

  const { toPDF, targetRef } = usePDF({
    filename: `${name || "item"}-barcode.pdf`,
  });

  const handlePDFDownload = () => {
    setPDFLoading(true);
    toPDF();
    setPDFLoading(false);
  };

  const handlePrint = useReactToPrint({
    content: () => targetRef.current,
  });

  // Dynamically calculate barcode width based on code length to prevent overflow
  const getBarcodeWidth = () => {
    const codeLength = code?.length || 0;
    if (codeLength > 20) return 1;
    if (codeLength > 15) return 1.5;
    if (codeLength > 10) return 2;
    return 2;
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          intent="outline"
          className="mt-3 w-full border-soft"
          iconStart={BarCodeIcon}
          iconEnd={Chevron}
        >
          <span className="text-left flex-1">{t("viewBarcode")}</span>
        </Button>
      </DialogTrigger>
      <DialogContentBase>
        <div className="flex items-center mb-4">
          <DialogTitle>{t("viewBarcode")}</DialogTitle>
          <DialogCross />
        </div>
        <div
          ref={targetRef}
          className="w-full rounded-4 py-4 px-4 sm:px-[72px] flex flex-col items-center bg-white overflow-hidden"
        >
          <div className="w-full flex justify-center overflow-x-auto">
            <Barcode
              value={code}
              displayValue={false}
              width={getBarcodeWidth()}
            />
          </div>
          <HeadingXl className="font-medium text-black text-center break-all max-w-full">
            {code}
          </HeadingXl>
        </div>
        <DialogDescription className="mt-6 text-center">
          {t("viewBarcodeDescription")}
        </DialogDescription>
        <DialogFooter className="sm:justify-between [&>button]:w-full">
          <ButtonWithLoader
            disabledAndLoading={isPdfLoading}
            onClick={handlePDFDownload}
            intent="outline"
            iconStart={DownloadIcon}
          >
            {t("download")}
          </ButtonWithLoader>
          <Button onClick={handlePrint} intent="outline" iconStart={PrintIcon}>
            {t("print")}
          </Button>
        </DialogFooter>
      </DialogContentBase>
    </Dialog>
  );
}

function BarCodeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
    >
      <mask
        id="mask0_2629_226663"
        style={{ maskType: "alpha" }}
        width="24"
        height="24"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
      </mask>
      <g mask="url(#mask0_2629_226663)">
        <path
          fill="#65636D"
          d="M1 19V5h2v14H1zm3 0V5h2v14H4zm3 0V5h1v14H7zm3 0V5h2v14h-2zm3 0V5h3v14h-3zm4 0V5h1v14h-1zm3 0V5h3v14h-3z"
        ></path>
      </g>
    </svg>
  );
}

function Chevron() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_2629_226665"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_2629_226665)">
        <path
          fill="currentColor"
          d="M8.4 8L5.8 5.4a.632.632 0 01-.183-.467c0-.188.061-.344.184-.466a.632.632 0 01.466-.184c.19 0 .345.062.467.184L9.8 7.533a.585.585 0 01.141.217.738.738 0 01.042.25.738.738 0 01-.042.25.585.585 0 01-.141.217l-3.067 3.066a.632.632 0 01-.467.184.632.632 0 01-.466-.184.632.632 0 01-.184-.466c0-.19.061-.345.184-.467L8.4 8z"
        ></path>
      </g>
    </svg>
  );
}
