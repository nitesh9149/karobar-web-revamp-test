import { DownloadIcon, PrintIcon } from "@/components/icons";
import {
  Button,
  buttonVariants,
  ButtonWithLoader,
} from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import BarcodePreviewPdf from "./barcode-preview-pdf";
import BarcodePdf from "./barcode-pdf";
import { BlobProvider, pdf, PDFDownloadLink } from "@react-pdf/renderer";
import { cn } from "@/utils";
import { useRef } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { BridgeContextProvider } from "@/context/bridge-context";
import mixpanel from "@/lib/mixpanel";

function BarcodePrintPreviewDialog({
  children,
  items,
  includeOptions,
  selectedPaperSize,
  pagesNeeded,
}: {
  children: React.ReactNode;
  items: any[];
  includeOptions: {
    includeBusinessName: boolean;
    includeItemName: boolean;
    includePrice: boolean;
    includeMRP: boolean;
    includeCurrency: boolean;
  };
  selectedPaperSize: string;
  pagesNeeded: number;
}) {
  const {
    includeBusinessName,
    includeItemName,
    includePrice,
    includeMRP,
    includeCurrency,
  } = includeOptions;

  const targetRef = useRef(null);
  const { t } = useTranslation();
  const { business } = useBusinessStore();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  const contextValues = {
    t,
    business,
    currencyPositionFormatter,
    includeOptions,
    selectedPaperSize,
    items,
  };

  const BarcodePreview = (
    <BarcodePreviewPdf
      includeOptions={includeOptions}
      selectedPaperSize={selectedPaperSize}
      items={items}
    />
  );

  const handlePrint = (url) => {
    if (url) {
      const iframe = targetRef.current;
      iframe.src = url;
      iframe.onload = () => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      };
    }
  };
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        className="max-w-[870px]"
        title={`Barcode Print Preview - ${pagesNeeded} Page${pagesNeeded > 1 ? "s" : ""}`}
      >
        <div>
          <DialogContentBorderedScrollableArea>
            {BarcodePreview}
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            {/* <Button iconStart={DownloadIcon} intent="outline">
              Download PDF
            </Button> */}
            <PDFDownloadLink
              document={
                <BridgeContextProvider value={contextValues}>
                  <BarcodePdf />
                </BridgeContextProvider>
              }
              fileName={`barcode-labels-${selectedPaperSize}.pdf`}
            >
              {({ loading, error }) => (
                <button
                  onClick={() => {
                    mixpanel.trackViewTransactionAction({
                      type: "barcode",
                      download: true,
                    });
                  }}
                  className={cn(
                    buttonVariants({
                      intent: "outline",
                      disabled: loading || !!error,
                    }),
                  )}
                >
                  <span>
                    <DownloadIcon />
                  </span>
                  {t("download")}
                </button>
              )}
            </PDFDownloadLink>

            <BlobProvider
              document={
                <BridgeContextProvider value={contextValues}>
                  <BarcodePdf />
                </BridgeContextProvider>
              }
            >
              {({ url, loading, error }) => (
                <button
                  className={cn(
                    buttonVariants({
                      disabled: loading || !!error,
                      className: "cursor-pointer",
                    }),
                  )}
                  onClick={() => {
                    handlePrint(url);
                    mixpanel.trackViewTransactionAction({
                      type: "barcode",
                      print: true,
                    });
                  }}
                >
                  <span>
                    <PrintIcon />
                  </span>
                  {t("printPDF")}
                </button>
              )}
            </BlobProvider>

            {/* <ButtonWithLoader
              onClick={handlePrintPDF}
              iconStart={PrintIcon}
              intent="primary"
            >
              Print Barcode
            </ButtonWithLoader> */}
          </DialogFooterBordered>
          <iframe ref={targetRef} className="hidden" />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}
export { BarcodePrintPreviewDialog };
